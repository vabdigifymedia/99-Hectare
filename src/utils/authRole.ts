import { AuthUser } from '../types';
import { tokenStorage } from '../api';

export function resolvePortalRole(rawRole?: string | null): AuthUser['role'] {
  const normalized = (rawRole || '').toLowerCase().trim();
  if (normalized === 'admin' || normalized === 'superadmin') return 'admin';
  if (normalized === 'agent' || normalized === 'builder') return 'agent';
  return 'user';
}

export function getDashboardPathForRole(rawRole?: string | null): string {
  const portalRole = resolvePortalRole(rawRole);
  if (portalRole === 'admin') return '/admin/dashboard';
  if (portalRole === 'agent') return '/agent/dashboard';
  return '/dashboard';
}

export function getActivePortalRole(currentUser?: AuthUser | null): AuthUser['role'] {
  return resolvePortalRole(tokenStorage.getRole() || currentUser?.role);
}
