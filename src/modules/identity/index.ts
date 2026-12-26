/**
 * Identity module public API.
 *
 * SERVER-ONLY: importing this surface from a client component would pull in
 * database and authentication server code. Client components must receive
 * identity data via props or server actions instead.
 */
export { auth, type NorthAuth, type NorthSession } from "./server/auth";
export {
  getCurrentSession,
  requirePlatformOwner,
  requireRole,
  requireSession,
} from "./server/guards";
export {
  assertRole,
  ForbiddenError,
  hasRole,
  isPlatformOwner,
  NORTH_ROLES,
  normalizeRole,
  type NorthRole,
} from "./server/authorization";
