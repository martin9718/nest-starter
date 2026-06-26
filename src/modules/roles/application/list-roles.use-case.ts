import { Injectable } from '@nestjs/common';
import { Paginated } from '../../../shared/pagination/paginated';
import { FindAllRolesParams } from '../domain/types/find-all-roles-params';
import { RoleResponse } from '../domain/role.entity';
import { RoleRepository } from '../domain/role.repository';

@Injectable()
export class ListRolesUseCase {
  constructor(private readonly roles: RoleRepository) {}

  async execute(params: FindAllRolesParams): Promise<Paginated<RoleResponse>> {
    const result = await this.roles.findAll(params);
    return {
      ...result,
      data: result.data.map((role) => role.toResponse()),
    };
  }
}
