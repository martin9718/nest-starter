export const PERMISSIONS = {
  USERS: {
    READ: 'users:read',
    WRITE: 'users:write',
  },
  ROLES: {
    READ: 'roles:read',
    WRITE: 'roles:write',
  },
} as const;

type PermissionGroup = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
export type PermissionCode = PermissionGroup[keyof PermissionGroup];

export const PERMISSION_CODES = Object.values(PERMISSIONS).flatMap((group) =>
  Object.values(group),
) as PermissionCode[];
