import { SetMetadata } from '@nestjs/common';

export enum PermissionMode {
  ALL = 'ALL',
  ANY = 'ANY',
}

export interface PermissionMetadata {
  codes: string[];
  mode: PermissionMode;
}

export const PERMISSIONS_KEY = 'permissions';

export const Permissions = (
  permissions: string | string[],
  mode: PermissionMode = PermissionMode.ALL,
) => {
  const codes = Array.isArray(permissions) ? permissions : [permissions];
  return SetMetadata<string, PermissionMetadata>(PERMISSIONS_KEY, {
    codes,
    mode,
  });
};
