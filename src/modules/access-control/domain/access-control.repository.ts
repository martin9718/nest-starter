import type { PermissionCode } from '../../../shared/infrastructure/auth/permissions/permissions.constants';

export abstract class AccessControlRepository {
  abstract resolveEffectivePermissions(
    userId: string,
  ): Promise<PermissionCode[]>;
}
