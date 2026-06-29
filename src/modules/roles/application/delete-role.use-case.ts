import { Injectable } from '@nestjs/common';
import { ProtectedRoleError } from '../domain/errors/protected-role.error';
import { RoleNotFoundError } from '../domain/errors/role-not-found.error';
import { RoleRepository } from '../domain/role.repository';
import { isProtectedRole } from '../domain/types/protected-roles';

@Injectable()
export class DeleteRoleUseCase {
  constructor(private readonly roles: RoleRepository) {}

  async execute(id: string): Promise<void> {
    const role = await this.roles.findById(id);
    if (!role) {
      throw new RoleNotFoundError(id);
    }
    if (isProtectedRole(role.name)) {
      throw new ProtectedRoleError(role.name);
    }
    await this.roles.delete(id);
  }
}
