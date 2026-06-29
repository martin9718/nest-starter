import { Injectable } from '@nestjs/common';
import { ProtectedRoleError } from '../domain/errors/protected-role.error';
import { RoleNameAlreadyExistsError } from '../domain/errors/role-name-already-exists.error';
import { RoleNotFoundError } from '../domain/errors/role-not-found.error';
import { RoleResponse } from '../domain/role.entity';
import { RoleRepository } from '../domain/role.repository';
import { isProtectedRole } from '../domain/types/protected-roles';
import { UpdateRoleDto } from './dtos/update-role.dto';

@Injectable()
export class UpdateRoleUseCase {
  constructor(private readonly roles: RoleRepository) {}

  async execute(dto: UpdateRoleDto): Promise<RoleResponse> {
    const role = await this.roles.findById(dto.id);
    if (!role) {
      throw new RoleNotFoundError(dto.id);
    }
    if (isProtectedRole(role.name)) {
      throw new ProtectedRoleError(role.name);
    }

    if (dto.name && dto.name !== role.name) {
      const existing = await this.roles.findByName(dto.name);
      if (existing) {
        throw new RoleNameAlreadyExistsError(dto.name);
      }
    }

    const updated = role.update({
      name: dto.name,
      displayName: dto.displayName,
      description: dto.description,
      permissions: dto.permissions,
      isActive: dto.isActive,
    });
    await this.roles.update(updated);
    return updated.toResponse();
  }
}
