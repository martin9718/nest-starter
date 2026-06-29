import { Injectable } from '@nestjs/common';
import type { PermissionCode } from '../../../shared/infrastructure/auth/permissions/permissions.constants';
import { PermissionRepository } from '../../permissions/domain/permission.repository';
import { UserNotFoundError } from '../../users/domain/errors/user-not-found.error';
import { UserRepository } from '../../users/domain/user.repository';
import { AccessControlRepository } from '../domain/access-control.repository';
import { PermissionEffect } from '../domain/types/permission-effect';

export interface UserPermissionOverrideView {
  code: PermissionCode;
  effect: PermissionEffect;
  reason: string | null;
}

@Injectable()
export class ListUserOverridesUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly permissions: PermissionRepository,
    private readonly accessControl: AccessControlRepository,
  ) {}

  async execute(userId: string): Promise<UserPermissionOverrideView[]> {
    if (!(await this.users.findById(userId))) {
      throw new UserNotFoundError(userId);
    }

    const overrides = await this.accessControl.listOverrides(userId);
    if (overrides.length === 0) {
      return [];
    }

    const permissions = await this.permissions.findAll();
    const codeById = new Map(permissions.map((p) => [p.id, p.code]));

    return overrides
      .map((override) => ({
        code: codeById.get(override.permissionId),
        effect: override.effect,
        reason: override.reason,
      }))
      .filter(
        (view): view is UserPermissionOverrideView => view.code !== undefined,
      );
  }
}
