export type UserRole = 'USER' | 'MODERATOR' | 'ADMIN';

export type Permission =
  | 'shayari:read'
  | 'shayari:moderate'
  | 'shayari:delete'
  | 'cron:run'
  | 'users:manage';

const ROLE_PERMISSIONS: Record<UserRole, Set<Permission>> = {
  USER: new Set(['shayari:read']),
  MODERATOR: new Set(['shayari:read', 'shayari:moderate']),
  ADMIN: new Set([
    'shayari:read',
    'shayari:moderate',
    'shayari:delete',
    'cron:run',
    'users:manage',
  ]),
};

export function hasPermission(
  role: UserRole | undefined | null,
  permission: Permission
): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}
