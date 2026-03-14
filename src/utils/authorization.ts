import type { RoleName } from '../types/role.types';
import type { UserSession } from '../types/user.types';

/**
 * Maps routes to the roles allowed to access them.
 *
 * BACKEND MIGRATION NOTE:
 * Today this is enforced client-side only. When a backend is added,
 * replicate this map server-side and validate the JWT/session there.
 * The client-side check here remains as a UX layer (preventing flashes
 * and bad redirects), but the real enforcement moves to the server.
 */
export const ROUTE_ROLES: Record<string, RoleName[]> = {
  '/chat': ['Admin', 'Manager', 'Supervisor', 'Common User'],
  '/admin/users': ['Admin'],
  '/admin/customers': ['Admin'],
  '/admin/customers/create': ['Admin'],
  '/admin/customers/edit/:id': ['Admin'],
  '/admin/roles': ['Admin'],
  '/admin/roles/create': ['Admin'],
  '/admin/roles/edit/:id': ['Admin'],
};

/** Check if the session contains at least one of the required roles. */
export function hasAnyRole(session: UserSession, roles: RoleName[]): boolean {
  return roles.some(role => session.roleNames.includes(role));
}

/**
 * Check whether a session may access a given route path.
 * If the path is not in ROUTE_ROLES, access is unrestricted.
 *
 * BACKEND MIGRATION NOTE:
 * Replace this function body with an async API call that verifies the
 * user's token server-side. ProtectedRoute will need to be made async or
 * use a loading state while that call resolves.
 */
export function canAccessRoute(session: UserSession | null, path: string): boolean {
  if (!session) return false;
  const allowed = ROUTE_ROLES[path];
  if (!allowed) return true; // unregistered paths are open
  return hasAnyRole(session, allowed);
}

/**
 * Returns the default home route for a given session.
 * Used after login and on the /403 page to redirect users to the right place.
 */
export function getDefaultRoute(session: UserSession): string {
  return session.roleNames.includes('Admin') ? '/admin/users' : '/chat';
}
