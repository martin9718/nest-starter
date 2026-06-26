import { Injectable } from '@nestjs/common';
import { UserNotFoundError } from '../../users/domain/errors/user-not-found.error';
import { UserResponse } from '../../users/domain/user.entity';
import { UserRepository } from '../../users/domain/user.repository';

@Injectable()
export class GetMeUseCase {
  constructor(private readonly users: UserRepository) {}

  async execute(userId: string): Promise<UserResponse> {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new UserNotFoundError(userId);
    }
    return user.toResponse();
  }
}
