import { headers } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import { auth, type NorthSession } from "./auth";
import { hasRole, type NorthRole } from "./authorization";

/**
 * Server-side authentication and route-protection utilities (identity module).
 * Every check runs on the server against the database-backed session; the UI is
 * never the enforcement point.
 */

/** Resolve the current database-backed session from request headers, or null. */
export async function getCurrentSession(): Promise<NorthSession | null> {
  return auth.api.getSession({ headers: await headers() });
}

/** Require an authenticated session; redirect unauthenticated visitors to /sign-in. */
export async function requireSession(): Promise<NorthSession> {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/sign-in");
  }
  return session;
}

/**
 * Require an authenticated session holding an exact role.
 * Insufficient roles render the app-level 403 UI (`src/app/forbidden.tsx`)
 * through Next.js `forbidden()` (requires `experimental.authInterrupts`).
 */
export async function requireRole(role: NorthRole): Promise<NorthSession> {
  const session = await requireSession();
  if (!hasRole(session.user.role, role)) {
    forbidden();
  }
  return session;
}

/** Require the server-owned Platform Owner role (never grantable through input). */
export async function requirePlatformOwner(): Promise<NorthSession> {
  return requireRole("platform_owner");
}
