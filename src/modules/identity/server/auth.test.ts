import { parseAdditionalUserInput, parseUserInput } from "better-auth/db";
import { getTableColumns } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { auth } from "./auth";
import { BOOTSTRAP_PASSWORD_POLICY } from "./bootstrap";
import {
  account as accountTable,
  session as sessionTable,
  user as userTable,
  verification as verificationTable,
} from "./schema";

describe("Better Auth configuration invariants", () => {
  it("enables email/password authentication but keeps public sign-up closed", () => {
    expect(auth.options.emailAndPassword?.enabled).toBe(true);
    expect(auth.options.emailAndPassword?.disableSignUp).toBe(true);
  });

  it("configures no social providers (no Google OAuth)", () => {
    expect(auth.options).not.toHaveProperty("socialProviders");
  });

  it("does not load Better Auth's admin plugin", () => {
    const pluginIds = (auth.options.plugins ?? []).map((plugin) => plugin.id);
    expect(pluginIds).not.toContain("admin");
    expect(pluginIds).toContain("next-cookies");
  });

  it("keeps role server-owned with a least-privilege default", () => {
    const role = auth.options.user?.additionalFields?.role;
    expect(role?.input).toBe(false);
    expect(role?.defaultValue).toBe("student");
  });

  it("generates UUID primary keys for the existing text id columns", () => {
    const generateId = auth.options.advanced?.database?.generateId;
    expect(typeof generateId).toBe("function");
    if (typeof generateId !== "function") return;
    const id = generateId();
    expect(id).not.toBe(false);
    expect(String(id)).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
  });

  it("disables cookie session caching so revocation is immediate", () => {
    expect(auth.options.session?.cookieCache?.enabled).not.toBe(true);
  });

  it("keeps the bootstrap password policy in sync with the Better Auth policy", () => {
    const policy = auth.options.emailAndPassword;
    expect(policy?.minPasswordLength).toBe(BOOTSTRAP_PASSWORD_POLICY.minPasswordLength);
    expect(policy?.maxPasswordLength).toBe(BOOTSTRAP_PASSWORD_POLICY.maxPasswordLength);
  });
});

describe("Better Auth -> identity schema mapping", () => {
  it("maps every Better Auth core field onto an existing identity table column", async () => {
    const context = await auth.$context;
    const tables = {
      user: userTable,
      session: sessionTable,
      account: accountTable,
      verification: verificationTable,
    } as const;

    for (const [modelName, table] of Object.entries(tables)) {
      const model = context.tables[modelName];
      if (!model) throw new Error(`Missing Better Auth model: ${modelName}`);
      const columns = getTableColumns(table);
      const propertyKeys = new Set(Object.keys(columns));
      for (const [fieldKey, field] of Object.entries(model.fields)) {
        // The Drizzle adapter resolves Better Auth fields by the Drizzle
        // property key, which then maps to the snake_case database column.
        const propertyKey = field.fieldName ?? fieldKey;
        const dbColumn = (columns as Record<string, { name: string } | undefined>)[propertyKey]
          ?.name;
        expect(
          propertyKeys.has(propertyKey),
          `${modelName}.${fieldKey} -> ${propertyKey} (db column: ${dbColumn ?? "missing"})`,
        ).toBe(true);
      }
    }
  });
});

describe("Better Auth role-input protection (real input parser)", () => {
  it("forces role to the least-privilege default on user creation", () => {
    const parsed = parseAdditionalUserInput(auth.options, { role: "platform_owner" });
    expect(parsed.role).toBe("student");
  });

  it("rejects role injection through user updates", () => {
    expect(() => parseUserInput(auth.options, { role: "platform_owner" }, "update")).toThrow(
      /role is not allowed to be set/,
    );
  });

  it("never fabricates a role when none is supplied", () => {
    const parsed = parseUserInput(auth.options, {}, "update");
    expect(parsed).not.toHaveProperty("role");
  });
});

describe("Better Auth session lookup without credentials", () => {
  it("returns no session when no session cookie is supplied", async () => {
    await expect(auth.api.getSession({ headers: new Headers() })).resolves.toBeNull();
  });
});
