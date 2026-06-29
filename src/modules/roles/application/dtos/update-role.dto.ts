import type { PermissionCode } from '../../../../shared/infrastructure/auth/permissions/permissions.constants';

export interface UpdateRoleDto {
  id: string;
  name?: string;
  displayName?: string;
  description?: string;
  permissions?: PermissionCode[];
  isActive?: boolean;
}
