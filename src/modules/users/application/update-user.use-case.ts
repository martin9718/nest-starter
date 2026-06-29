import { Injectable } from '@nestjs/common';
import { UserNotFoundError } from '../domain/errors/user-not-found.error';
import { UserResponse } from '../domain/user.entity';
import { UserRepository } from '../domain/user.repository';
import { UpdateUserDto } from './dtos/update-user.dto';

@Injectable()
export class UpdateUserUseCase {
  constructor(private readonly users: UserRepository) {}

  async execute(dto: UpdateUserDto): Promise<UserResponse> {
    const user = await this.users.findById(dto.id);
    if (!user) {
      throw new UserNotFoundError(dto.id);
    }

    const updated = user.update({
      name: dto.name,
      role: dto.role,
      isActive: dto.isActive,
    });
    await this.users.update(updated);
    return updated.toResponse();
  }
}
