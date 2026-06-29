import { Injectable } from '@nestjs/common';
import { PermissionResponse } from '../domain/permission.entity';
import { PermissionRepository } from '../domain/permission.repository';

@Injectable()
export class ListPermissionsUseCase {
  constructor(private readonly permissions: PermissionRepository) {}

  async execute(): Promise<PermissionResponse[]> {
    const permissions = await this.permissions.findAll();
    return permissions.map((permission) => permission.toResponse());
  }
}
