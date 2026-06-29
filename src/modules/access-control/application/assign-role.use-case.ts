import { Injectable } from '@nestjs/common';
import { ProtectedRoleError } from '../../roles/domain/errors/protected-role.error';
import { RoleNotFoundError } from '../../roles/domain/errors/role-not-found.error';
import { RoleRepository } from '../../roles/domain/role.repository';
import { isProtectedRole } from '../../roles/domain/types/protected-roles';
import { UserNotFoundError } from '../../users/domain/errors/user-not-found.error';
import { UserRepository } from '../../users/domain/user.repository';
import { AccessControlRepository } from '../domain/access-control.repository';

@Injectable()
export class AssignRoleUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly roles: RoleRepository,
    private readonly accessControl: AccessControlRepository,
  ) {}

  async execute(userId: string, roleId: string): Promise<void> {
    if (!(await this.users.findById(userId))) {
      throw new UserNotFoundError(userId);
    }

    const role = await this.roles.findById(roleId);
    if (!role) {
      throw new RoleNotFoundError(roleId);
    }
    if (isProtectedRole(role.name)) {
      throw new ProtectedRoleError(role.name);
    }

    await this.accessControl.assignRole(userId, roleId);
  }
}
