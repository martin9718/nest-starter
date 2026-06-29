import type { PermissionCode } from '../../../shared/infrastructure/auth/permissions/permissions.constants';
import { Permission } from './permission.entity';

export abstract class PermissionRepository {
  abstract findAll(): Promise<Permission[]>;
  abstract findByCodes(codes: PermissionCode[]): Promise<Permission[]>;
}
