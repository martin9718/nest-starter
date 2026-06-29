import type { PermissionCode } from '../../../../shared/infrastructure/auth/permissions/permissions.constants';

export interface CreateRoleDto {
  name: string;
  displayName?: string;
  description?: string;
  permissions: PermissionCode[];
}
