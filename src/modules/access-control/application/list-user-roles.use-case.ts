import { Injectable } from '@nestjs/common';
import { Role, RoleResponse } from '../../roles/domain/role.entity';
import { RoleRepository } from '../../roles/domain/role.repository';
import { UserNotFoundError } from '../../users/domain/errors/user-not-found.error';
import { UserRepository } from '../../users/domain/user.repository';
import { AccessControlRepository } from '../domain/access-control.repository';

@Injectable()
export class ListUserRolesUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly roles: RoleRepository,
    private readonly accessControl: AccessControlRepository,
  ) {}

  async execute(userId: string): Promise<RoleResponse[]> {
    if (!(await this.users.findById(userId))) {
      throw new UserNotFoundError(userId);
    }

    const roleIds = await this.accessControl.listRoleIds(userId);
    const roles = await Promise.all(
      roleIds.map((id) => this.roles.findById(id)),
    );

    return roles
      .filter((role): role is Role => role !== null)
      .map((role) => role.toResponse());
  }
}
