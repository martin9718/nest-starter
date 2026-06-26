import { Injectable } from '@nestjs/common';
import { RoleNotFoundError } from '../domain/errors/role-not-found.error';
import { RoleResponse } from '../domain/role.entity';
import { RoleRepository } from '../domain/role.repository';

@Injectable()
export class GetRoleUseCase {
  constructor(private readonly roles: RoleRepository) {}

  async execute(id: string): Promise<RoleResponse> {
    const role = await this.roles.findById(id);
    if (!role) {
      throw new RoleNotFoundError(id);
    }
    return role.toResponse();
  }
}
