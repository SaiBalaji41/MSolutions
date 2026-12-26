export type AdminRole = 'SUPER_ADMIN' | 'CONTENT_MANAGER' | 'SALES_MANAGER';

export type AdminPermission =
  | 'dashboard:read'
  | 'products:read'
  | 'products:manage'
  | 'categories:manage'
  | 'enquiries:read'
  | 'enquiries:write'
  | 'enquiries:export'
  | 'quotations:read'
  | 'quotations:manage'
  | 'content:manage'
  | 'media:manage'
  | 'settings:manage'
  | 'admins:manage'
  | 'audit:read';

const ROLE_PERMISSIONS: Record<AdminRole, ReadonlySet<AdminPermission>> = {
  SUPER_ADMIN: new Set<AdminPermission>([
    'dashboard:read',
    'products:read',
    'products:manage',
    'categories:manage',
    'enquiries:read',
    'enquiries:write',
    'enquiries:export',
    'quotations:read',
    'quotations:manage',
    'content:manage',
    'media:manage',
    'settings:manage',
    'admins:manage',
    'audit:read',
  ]),
  CONTENT_MANAGER: new Set<AdminPermission>([
    'dashboard:read',
    'products:read',
    'products:manage',
    'categories:manage',
    'content:manage',
    'media:manage',
  ]),
  SALES_MANAGER: new Set<AdminPermission>([
    'dashboard:read',
    'products:read',
    'enquiries:read',
    'enquiries:write',
    'enquiries:export',
    'quotations:read',
    'quotations:manage',
  ]),
};

export function hasPermission(role: AdminRole, permission: AdminPermission): boolean {
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

export function getPermissionsForRole(role: AdminRole): AdminPermission[] {
  return Array.from(ROLE_PERMISSIONS[role] ?? []);
}
