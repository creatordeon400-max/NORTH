import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/infrastructure/database/client";
import { account, session, user, verification } from "./schema";

/**
 * NORTH Better Auth server instance (identity module, server-only).
 *
 * Deliberate security posture:
 * - Public registration is CLOSED (disableSignUp) until the legal, age/safeguarding
 *   and email-verification decisions are resolved by the founder.
 * - No social providers (no Google OAuth).
 * - The admin plugin is not loaded, so nothing can self-grant administrator or
 *   Platform Owner authority. `role` is server-owned: it cannot be supplied as sign-up
 *   input, defaults to least privilege ("student"), and is only ever changed through
 *   explicit server-side governance.
 * - Cookie session caching is disabled so database session revocation takes effect
 *   immediately on every request.
 * - Text primary keys (Better Auth adapter contract) are populated with UUIDs.
 */
export const auth = betterAuth({
  appName: "NORTH",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "student",
        // Never accept role values from client input (prevents privilege escalation).
        input: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: { enabled: false },
  },
  advanced: {
    database: {
      // Existing identity tables use text primary keys; generate UUID values so
      // NORTH-wide UUID identification holds without a migration.
      generateId: () => crypto.randomUUID(),
    },
  },
  trustedOrigins: (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? process.env.BETTER_AUTH_URL ?? "")
    .split(/[,s]+/)
    .map((origin) => origin.trim())
    .filter(Boolean),
  plugins: [nextCookies()],
});

export type NorthAuth = typeof auth;
export type NorthSession = typeof auth.$Infer.Session;
