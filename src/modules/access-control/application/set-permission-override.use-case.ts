import { Injectable } from '@nestjs/common';
import { PermissionNotFoundError } from '../../permissions/domain/errors/permission-not-found.error';
import { PermissionRepository } from '../../permissions/domain/permission.repository';
import { UserNotFoundError } from '../../users/domain/errors/user-not-found.error';
import { UserRepository } from '../../users/domain/user.repository';
import { AccessControlRepository } from '../domain/access-control.repository';
import { SetPermissionOverrideDto } from './dtos/set-permission-override.dto';

@Injectable()
export class SetPermissionOverrideUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly permissions: PermissionRepository,
    private readonly accessControl: AccessControlRepository,
  ) {}

  async execute(dto: SetPermissionOverrideDto): Promise<void> {
    if (!(await this.users.findById(dto.userId))) {
      throw new UserNotFoundError(dto.userId);
    }

    const [permission] = await this.permissions.findByCodes([dto.code]);
    if (!permission) {
      throw new PermissionNotFoundError(dto.code);
    }

    await this.accessControl.setOverride(
      dto.userId,
      permission.id,
      dto.effect,
      dto.reason ?? null,
    );
  }
}
