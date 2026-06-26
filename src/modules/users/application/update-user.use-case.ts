import { Injectable } from '@nestjs/common';
import { RoleNotFoundError } from '../../roles/domain/errors/role-not-found.error';
import { RoleRepository } from '../../roles/domain/role.repository';
import { UserNotFoundError } from '../domain/errors/user-not-found.error';
import { UserResponse } from '../domain/user.entity';
import { UserRepository } from '../domain/user.repository';
import { UpdateUserDto } from './dtos/update-user.dto';

@Injectable()
export class UpdateUserUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly roles: RoleRepository,
  ) {}

  async execute(dto: UpdateUserDto): Promise<UserResponse> {
    const user = await this.users.findById(dto.id);
    if (!user) {
      throw new UserNotFoundError(dto.id);
    }

    if (dto.roleId && !(await this.roles.findById(dto.roleId))) {
      throw new RoleNotFoundError(dto.roleId);
    }

    const updated = user.update({
      name: dto.name,
      role: dto.role,
      roleId: dto.roleId,
    });
    await this.users.update(updated);
    return updated.toResponse();
  }
}
