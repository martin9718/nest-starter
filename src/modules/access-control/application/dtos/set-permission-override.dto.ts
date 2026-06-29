import type { PermissionCode } from '../../../../shared/infrastructure/auth/permissions/permissions.constants';
import { PermissionEffect } from '../../domain/types/permission-effect';

export interface SetPermissionOverrideDto {
  userId: string;
  code: PermissionCode;
  effect: PermissionEffect;
  reason?: string;
}
