/**
 * NORTH platform authorization policy (identity module, server-only, pure).
 *
 * Roles are exact-match and least-privilege by default:
 * - Unknown, missing or malformed role values are treated as "student".
 * - Platform Owner authority is granted only by the exact "platform_owner" role,
 *   which is server-owned and never accepted from user input.
 * - Institution-scoped authority (school_owner) is enforced by its owning domain;
 *   this module does not expand it into platform-wide authority.
 */

export const NORTH_ROLES = ["platform_owner", "school_owner", "moderator", "student"] as const;

export type NorthRole = (typeof NORTH_ROLES)[number];

export class ForbiddenError extends Error {
  constructor(message = "Forbidden") {
    super(message);
    this.name = "ForbiddenError";
  }
}

/** Map any stored/claimed role value to an exact known role, defaulting to least privilege. */
export function normalizeRole(role: string | null | undefined): NorthRole {
  return NORTH_ROLES.find((known) => known === role) ?? "student";
}

/** Exact-match role check (no hierarchy, no substring matching, no casing tolerance). */
export function hasRole(
  role: string | null | undefined,
  allowed: NorthRole | readonly NorthRole[],
): boolean {
  const normalized = normalizeRole(role);
  return Array.isArray(allowed)
    ? (allowed as readonly NorthRole[]).includes(normalized)
    : allowed === normalized;
}

/** True only for the exact server-owned Platform Owner role. */
export function isPlatformOwner(role: string | null | undefined): boolean {
  return hasRole(role, "platform_owner");
}

/** Throw ForbiddenError unless the role exactly matches the required role. */
export function assertRole(role: string | null | undefined, required: NorthRole): void {
  if (!hasRole(role, required)) {
    throw new ForbiddenError(`Requires role: ${required}`);
  }
}
