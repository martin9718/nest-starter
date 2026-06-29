export const PERMISSION_EFFECTS = ['ALLOW', 'DENY'] as const;

export type PermissionEffect = (typeof PERMISSION_EFFECTS)[number];
