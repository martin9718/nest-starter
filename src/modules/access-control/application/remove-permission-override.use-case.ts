import { Injectable } from '@nestjs/common';
import type { PermissionCode } from '../../../shared/infrastructure/auth/permissions/permissions.constants';
import { PermissionNotFoundError } from '../../permissions/domain/errors/permission-not-found.error';
import { PermissionRepository } from '../../permissions/domain/permission.repository';
import { UserNotFoundError } from '../../users/domain/errors/user-not-found.error';
import { UserRepository } from '../../users/domain/user.repository';
import { AccessControlRepository } from '../domain/access-control.repository';

@Injectable()
export class RemovePermissionOverrideUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly permissions: PermissionRepository,
    private readonly accessControl: AccessControlRepository,
  ) {}

  async execute(userId: string, code: PermissionCode): Promise<void> {
    if (!(await this.users.findById(userId))) {
      throw new UserNotFoundError(userId);
    }

    const [permission] = await this.permissions.findByCodes([code]);
    if (!permission) {
      throw new PermissionNotFoundError(code);
    }

    await this.accessControl.removeOverride(userId, permission.id);
  }
}
