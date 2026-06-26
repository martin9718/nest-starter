import { Injectable } from '@nestjs/common';
import { UserNotFoundError } from '../domain/errors/user-not-found.error';
import { UserResponse } from '../domain/user.entity';
import { UserRepository } from '../domain/user.repository';

@Injectable()
export class GetUserUseCase {
  constructor(private readonly users: UserRepository) {}

  async execute(id: string): Promise<UserResponse> {
    const user = await this.users.findById(id);
    if (!user) {
      throw new UserNotFoundError(id);
    }
    return user.toResponse();
  }
}
