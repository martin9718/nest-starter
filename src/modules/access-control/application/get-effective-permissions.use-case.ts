import { Injectable } from '@nestjs/common';
import type { PermissionCode } from '../../../shared/infrastructure/auth/permissions/permissions.constants';
import { UserNotFoundError } from '../../users/domain/errors/user-not-found.error';
import { UserRepository } from '../../users/domain/user.repository';
import { AccessControlRepository } from '../domain/access-control.repository';

@Injectable()
export class GetEffectivePermissionsUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly accessControl: AccessControlRepository,
  ) {}

  async execute(userId: string): Promise<PermissionCode[]> {
    if (!(await this.users.findById(userId))) {
      throw new UserNotFoundError(userId);
    }

    return this.accessControl.resolveEffectivePermissions(userId);
  }
}
