import type { PermissionCode } from '../../../../shared/infrastructure/auth/permissions/permissions.constants';

export interface CreateRoleDto {
  name: string;
  description?: string;
  permissions: PermissionCode[];
}
