import { Injectable } from '@nestjs/common';
import { RoleNotFoundError } from '../domain/errors/role-not-found.error';
import { RoleRepository } from '../domain/role.repository';

@Injectable()
export class DeleteRoleUseCase {
  constructor(private readonly roles: RoleRepository) {}

  async execute(id: string): Promise<void> {
    const role = await this.roles.findById(id);
    if (!role) {
      throw new RoleNotFoundError(id);
    }
    await this.roles.delete(id);
  }
}
