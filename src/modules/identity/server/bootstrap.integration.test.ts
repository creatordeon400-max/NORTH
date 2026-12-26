import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import { Pool } from "pg";
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { hashPassword, verifyPassword } from "better-auth/crypto";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { auth } from "./auth";
import { account, session, user, verification } from "./schema";
import { auditLogs } from "@/modules/governance/server/schema";
import { BOOTSTRAP_ACTION, FOUNDER_EMAIL, runBootstrap } from "./bootstrap";
import { assertTestDatabaseUrl } from "./test-database-guard";
import { cleanupCreatedBootstrapRows } from "./test-database-cleanup";

/**
 * Bootstrap integration tests run ONLY against a dedicated test database.
 * They never create databases or roles, and never run migrations. Without
 * TEST_DATABASE_URL the suite is skipped.
 */
const testDatabaseUrl = process.env.TEST_DATABASE_URL;

assertTestDatabaseUrl(testDatabaseUrl, process.env.DATABASE_URL);

const identityTables = { user, session, account, verification };

describe.skipIf(!testDatabaseUrl)("Bootstrap integration (dedicated test database)", () => {
  let pool: Pool;
  let testDb: NodePgDatabase;
  let openAuth: ReturnType<typeof createAuth>;
  const createdUserIds: string[] = [];

  function createAuth(overrides: BetterAuthOptions = {}) {
    return betterAuth({
      ...auth.options,
      baseURL: "http://north.localhost:3000",
      secret: process.env.BETTER_AUTH_SECRET ?? "integration-test-secret-not-for-production",
      // The Next.js cookie plugin needs a request context; tests use response headers.
      plugins: [],
      rateLimit: { enabled: false },
      database: drizzleAdapter(testDb, { provider: "pg", schema: identityTables }),
      ...overrides,
    });
  }

  beforeAll(() => {
    pool = new Pool({ connectionString: testDatabaseUrl, max: 1 });
    testDb = drizzle(pool);
    openAuth = createAuth({
      // Test-only: allows signing in with the bootstrap-provided credentials.
      emailAndPassword: { ...auth.options.emailAndPassword, disableSignUp: false },
    });
  });

  afterAll(async () => {
    await pool.end();
  });

  afterEach(async () => {
    await cleanupCreatedBootstrapRows(testDb, createdUserIds);
    createdUserIds.length = 0;
  });

  it("creates the founder with the platform_owner role, a credential account, and an audit record", async () => {
    const result = await runBootstrap(
      { db: testDb, hashPassword },
      "correct-horse-battery",
    );
    createdUserIds.push(result.userId);

    const userRows = await testDb.select().from(user).where(eq(user.id, result.userId));
    expect(userRows).toHaveLength(1);
    expect(userRows[0]?.role).toBe("platform_owner");
    expect(userRows[0]?.email).toBe(FOUNDER_EMAIL);
    expect(userRows[0]?.emailVerified).toBe(false);

    const accountRows = await testDb.select().from(account).where(eq(account.userId, result.userId));
    expect(accountRows).toHaveLength(1);
    expect(accountRows[0]?.providerId).toBe("credential");
    expect(accountRows[0]?.accountId).toBe(result.userId);
    expect(accountRows[0]?.userId).toBe(result.userId);
    expect(typeof accountRows[0]?.password).toBe("string");
    if (!accountRows[0]?.password) throw new Error("account password missing");
    expect(
      await verifyPassword({ hash: accountRows[0].password, password: "correct-horse-battery" }),
    ).toBe(true);
    expect(
      await verifyPassword({ hash: accountRows[0].password, password: "definitely-wrong-password" }),
    ).toBe(false);

    const auditRows = await testDb
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.action, BOOTSTRAP_ACTION));
    expect(auditRows).toHaveLength(1);
    expect(auditRows[0]?.entityKind).toBe("user");
    expect(auditRows[0]?.entityId).toBe(result.userId);
    expect(auditRows[0]?.actorUserId).toBeNull();
    expect(auditRows[0]?.metadata).toEqual({
      email: FOUNDER_EMAIL,
      method: "bootstrap",
    });
  });

  it("refuses a second bootstrap run (bootstrap is one-shot)", async () => {
    const first = await runBootstrap(
      { db: testDb, hashPassword },
      "correct-horse-battery",
    );
    createdUserIds.push(first.userId);
    await expect(
      runBootstrap({ db: testDb, hashPassword }, "correct-horse-battery"),
    ).rejects.toThrow(/Bootstrap already completed/);
  });

  it("refuses when the founder email already exists", async () => {
    const id = crypto.randomUUID();
    await testDb.insert(user).values({ id, name: "Pre-existing", email: FOUNDER_EMAIL });
    createdUserIds.push(id);
    await expect(
      runBootstrap({ db: testDb, hashPassword }, "correct-horse-battery"),
    ).rejects.toThrow(/Founder account already exists/);
  });

  it("refuses when a Platform Owner already exists", async () => {
    const id = crypto.randomUUID();
    await testDb.insert(user).values({
      id,
      name: "Pre-existing Owner",
      email: `owner-${id}@north.invalid`,
      role: "platform_owner",
    });
    createdUserIds.push(id);
    await expect(
      runBootstrap({ db: testDb, hashPassword }, "correct-horse-battery"),
    ).rejects.toThrow(/Bootstrap already completed/);
  });

  it("lets the bootstrapped founder sign in with Better Auth", async () => {
    const result = await runBootstrap(
      { db: testDb, hashPassword },
      "correct-horse-battery",
    );
    createdUserIds.push(result.userId);

    await expect(
      openAuth.api.signInEmail({
        body: { email: FOUNDER_EMAIL, password: "definitely-wrong-password" },
      }),
    ).rejects.toThrow();

    const signIn = await openAuth.api.signInEmail({
      body: { email: FOUNDER_EMAIL, password: "correct-horse-battery" },
      returnHeaders: true,
    });
    const cookie = (signIn.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
    if (!cookie) throw new Error("No session cookie was returned by sign-in");
    const headers = new Headers({ cookie });
    const foundSession = await openAuth.api.getSession({ headers });
    expect(foundSession).not.toBeNull();
    if (foundSession) {
      expect(foundSession.user.email).toBe(FOUNDER_EMAIL);
    }
  });
});
