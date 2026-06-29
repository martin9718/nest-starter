import type { PermissionCode } from '../../../shared/infrastructure/auth/permissions/permissions.constants';
import { PermissionEffect } from './types/permission-effect';

export interface UserPermissionOverride {
  permissionId: string;
  effect: PermissionEffect;
  reason: string | null;
}

export abstract class AccessControlRepository {
  abstract resolveEffectivePermissions(
    userId: string,
  ): Promise<PermissionCode[]>;

  abstract listRoleIds(userId: string): Promise<string[]>;
  abstract assignRole(userId: string, roleId: string): Promise<void>;
  abstract removeRole(userId: string, roleId: string): Promise<void>;

  abstract listOverrides(userId: string): Promise<UserPermissionOverride[]>;
  abstract setOverride(
    userId: string,
    permissionId: string,
    effect: PermissionEffect,
    reason: string | null,
  ): Promise<void>;
  abstract removeOverride(userId: string, permissionId: string): Promise<void>;
}
