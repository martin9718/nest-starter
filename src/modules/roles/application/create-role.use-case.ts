import { Injectable } from '@nestjs/common';
import { RoleNameAlreadyExistsError } from '../domain/errors/role-name-already-exists.error';
import { Role, RoleResponse } from '../domain/role.entity';
import { RoleRepository } from '../domain/role.repository';
import { CreateRoleDto } from './dtos/create-role.dto';

@Injectable()
export class CreateRoleUseCase {
  constructor(private readonly roles: RoleRepository) {}

  async execute(dto: CreateRoleDto): Promise<RoleResponse> {
    const existing = await this.roles.findByName(dto.name);
    if (existing) {
      throw new RoleNameAlreadyExistsError(dto.name);
    }

    const role = Role.create({
      name: dto.name,
      displayName: dto.displayName,
      description: dto.description,
      permissions: dto.permissions,
    });

    const created = await this.roles.create(role);
    return created.toResponse();
  }
}
