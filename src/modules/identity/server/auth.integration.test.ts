import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { count, eq, inArray } from "drizzle-orm";
import { Pool } from "pg";
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { auth } from "./auth";
import { account, session, user, verification } from "./schema";
import { assertTestDatabaseUrl } from "./test-database-guard";

/**
 * Integration tests run ONLY against a dedicated test database.
 * They never create databases or roles, and never run migrations.
 * Without TEST_DATABASE_URL the suite is skipped.
 */
const testDatabaseUrl = process.env.TEST_DATABASE_URL;

assertTestDatabaseUrl(testDatabaseUrl, process.env.DATABASE_URL);

const identityTables = { user, session, account, verification };

describe.skipIf(!testDatabaseUrl)("Better Auth integration (dedicated test database)", () => {
  let pool: Pool;
  let testDb: NodePgDatabase;
  let closedAuth: ReturnType<typeof createAuth>;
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
    closedAuth = createAuth();
    openAuth = createAuth({
      // Test-only: creates disposable users in the dedicated test database.
      emailAndPassword: { ...auth.options.emailAndPassword, disableSignUp: false },
    });
  });

  afterAll(async () => {
    if (createdUserIds.length > 0) {
      await testDb.delete(user).where(inArray(user.id, createdUserIds));
    }
    // Close only the dedicated test pool, never the shared application pool.
    await pool.end();
  });

  async function createUserSession() {
    const email = `test-${crypto.randomUUID()}@north.invalid`;
    const result = await openAuth.api.signUpEmail({
      body: { name: "Integration Test", email, password: "correct-horse-battery" },
      returnHeaders: true,
    });
    const userId = result.response.user.id;
    createdUserIds.push(userId);
    const setCookie = result.headers.get("set-cookie") ?? "";
    const cookie = setCookie.split(";")[0] ?? "";
    if (!cookie) throw new Error("No session cookie was returned by sign-up");
    return { cookie, userId, email };
  }

  it("rejects the sign-up endpoint while disableSignUp is enabled", async () => {
    const email = `blocked-${crypto.randomUUID()}@north.invalid`;
    await expect(
      closedAuth.api.signUpEmail({
        body: { name: "Blocked", email, password: "correct-horse-battery" },
      }),
    ).rejects.toMatchObject({
      statusCode: 400,
      body: { code: "EMAIL_PASSWORD_SIGN_UP_DISABLED" },
    });
    const rows = await testDb.select({ total: count() }).from(user).where(eq(user.email, email));
    expect(rows[0]?.total).toBe(0);
  });

  it("revokes the session on sign-out", async () => {
    const { cookie } = await createUserSession();
    const headers = new Headers({ cookie });
    await expect(openAuth.api.getSession({ headers })).resolves.not.toBeNull();
    await openAuth.api.signOut({ headers });
    await expect(openAuth.api.getSession({ headers })).resolves.toBeNull();
  });

  it("rejects an expired session", async () => {
    const { cookie, userId } = await createUserSession();
    const headers = new Headers({ cookie });
    const rows = await testDb
      .select({ id: session.id })
      .from(session)
      .where(eq(session.userId, userId));
    const sessionId = rows[0]?.id;
    if (!sessionId) throw new Error("No session row was created");
    await testDb
      .update(session)
      .set({ expiresAt: new Date(Date.now() - 60_000) })
      .where(eq(session.id, sessionId));
    await expect(openAuth.api.getSession({ headers })).resolves.toBeNull();
  });
});
