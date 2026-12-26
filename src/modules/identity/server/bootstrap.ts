import { createInterface, type Interface } from "node:readline";
import { Writable } from "node:stream";
import { sql } from "drizzle-orm";
import { eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { hashPassword } from "better-auth/crypto";
import { db } from "@/infrastructure/database/client";
import { account, user } from "./schema";
import { auditLogs } from "@/modules/governance/server/schema";

export const FOUNDER_EMAIL = "creatordeon400@gmail.com";
export const BOOTSTRAP_ACTION = "account_provisioned";

export type BootstrapEnv = Record<string, string | undefined>;

export class BootstrapRefusedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BootstrapRefusedError";
  }
}

export const BOOTSTRAP_PASSWORD_POLICY = {
  minPasswordLength: 12,
  maxPasswordLength: 128,
} as const;

export function assertBootstrapGate(env: BootstrapEnv = process.env): void {
  if (env.NODE_ENV === "production") {
    throw new BootstrapRefusedError(
      "Bootstrap is only available outside production",
    );
  }
  if (env.NORTH_BOOTSTRAP_ENABLED !== "true") {
    throw new BootstrapRefusedError('NORTH_BOOTSTRAP_ENABLED must be "true"');
  }
  if (env.NORTH_BOOTSTRAP_EMAIL !== FOUNDER_EMAIL) {
    throw new BootstrapRefusedError(
      `NORTH_BOOTSTRAP_EMAIL must be "${FOUNDER_EMAIL}"`,
    );
  }
}

export function assertPasswordPolicy(password: string): void {
  if (
    password.length < BOOTSTRAP_PASSWORD_POLICY.minPasswordLength ||
    password.length > BOOTSTRAP_PASSWORD_POLICY.maxPasswordLength
  ) {
    throw new BootstrapRefusedError(
      `Password must be between ${BOOTSTRAP_PASSWORD_POLICY.minPasswordLength} and ${BOOTSTRAP_PASSWORD_POLICY.maxPasswordLength} characters`,
    );
  }
}

export class SilentOutput extends Writable {
  _write(
    _chunk: unknown,
    _encoding: unknown,
    callback: (error?: Error | null) => void,
  ): void {
    callback();
  }
}

export async function promptMaskedPassword(prompt: string): Promise<string> {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new BootstrapRefusedError(
      "Interactive TTY required for masked password entry",
    );
  }
  process.stdout.write(prompt);
  let rl: Interface;
  try {
    rl = createInterface({
      input: process.stdin,
      output: new SilentOutput(),
      terminal: true,
    });
  } catch {
    throw new BootstrapRefusedError("Password entry is unavailable");
  }
  return await new Promise<string>((resolve, reject) => {
    let settled = false;
    const finish = (settle: () => void) => {
      if (settled) return;
      settled = true;
      settle();
    };
    const cancel = () =>
      finish(() => reject(new BootstrapRefusedError("Password entry cancelled")));
    rl.on("close", cancel);
    rl.on("SIGINT", () => {
      try {
        rl.close();
      } catch {
        // Interface may already be closed; raw mode restore is handled there.
      }
      cancel();
    });
    rl.question("", (answer) => {
      finish(() => {
        rl.close();
        if (typeof answer === "string") {
          resolve(answer);
        } else {
          cancel();
        }
      });
    });
  });
}

export async function promptConfirmedPassword(): Promise<string> {
  const first = await promptMaskedPassword("Enter founder password: ");
  const second = await promptMaskedPassword("Confirm password: ");
  if (first !== second) {
    throw new BootstrapRefusedError("Passwords do not match");
  }
  return first;
}

export async function verifyTerminalPrompt(env: BootstrapEnv = process.env): Promise<void> {
  assertBootstrapGate(env);
  const first = await promptMaskedPassword("Verify-terminal test password: ");
  const second = await promptMaskedPassword("Confirm test password: ");
  if (first !== second) {
    throw new BootstrapRefusedError("Passwords do not match");
  }
  console.log("Password entries match");
}

export type BootstrapDeps = {
  db: NodePgDatabase;
  hashPassword: (password: string) => Promise<string>;
};

export type BootstrapResult = {
  userId: string;
  email: string;
};

export async function runBootstrap(
  deps: BootstrapDeps,
  password: string,
): Promise<BootstrapResult> {
  assertPasswordPolicy(password);
  const hash = await deps.hashPassword(password);

  return await deps.db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(4242)`);

    const owners = await tx
      .select({ id: user.id })
      .from(user)
      .where(eq(user.role, "platform_owner"));
    if (owners.length > 0) {
      throw new BootstrapRefusedError(
        "Bootstrap already completed: a Platform Owner already exists",
      );
    }

    const existing = await tx
      .select({ id: user.id })
      .from(user)
      .where(eq(user.email, FOUNDER_EMAIL));
    if (existing.length > 0) {
      throw new BootstrapRefusedError(
        `Founder account already exists: ${FOUNDER_EMAIL}`,
      );
    }

    const auditRows = await tx
      .select({ id: auditLogs.id })
      .from(auditLogs)
      .where(eq(auditLogs.action, BOOTSTRAP_ACTION));
    if (auditRows.length > 0) {
      throw new BootstrapRefusedError(
        "Bootstrap already recorded in audit_logs",
      );
    }

    const userId = crypto.randomUUID();
    const name = FOUNDER_EMAIL.split("@")[0];

    await tx.insert(user).values({
      id: userId,
      name,
      email: FOUNDER_EMAIL,
      emailVerified: false,
      image: null,
      role: "platform_owner",
    });

    await tx.insert(account).values({
      id: crypto.randomUUID(),
      accountId: userId,
      providerId: "credential",
      userId,
      password: hash,
    });

    await tx.insert(auditLogs).values({
      id: crypto.randomUUID(),
      actorUserId: null,
      action: BOOTSTRAP_ACTION,
      entityKind: "user",
      entityId: userId,
      metadata: { email: FOUNDER_EMAIL, method: "bootstrap" },
    });

    return { userId, email: FOUNDER_EMAIL };
  });
}

export async function bootstrapFounder(): Promise<BootstrapResult> {
  assertBootstrapGate();
  const password = await promptConfirmedPassword();
  assertPasswordPolicy(password);
  return await runBootstrap({ db, hashPassword }, password);
}
