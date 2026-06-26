import { Injectable } from '@nestjs/common';
import { Paginated } from '../../../shared/pagination/paginated';
import { FindAllUsersParams } from '../domain/types/find-all-users-params';
import { UserResponse } from '../domain/user.entity';
import { UserRepository } from '../domain/user.repository';

@Injectable()
export class ListUsersUseCase {
  constructor(private readonly users: UserRepository) {}

  async execute(params: FindAllUsersParams): Promise<Paginated<UserResponse>> {
    const result = await this.users.findAll(params);
    return {
      ...result,
      data: result.data.map((user) => user.toResponse()),
    };
  }
}
