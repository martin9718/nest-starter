import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import type { PermissionCode } from '../../../../shared/infrastructure/auth/permissions/permissions.constants';
import { Permission } from '../../domain/permission.entity';
import { PermissionRepository } from '../../domain/permission.repository';
import { PermissionModel } from './models/permission.model';

@Injectable()
export class SequelizePermissionRepository extends PermissionRepository {
  constructor(
    @InjectModel(PermissionModel)
    private readonly permissionModel: typeof PermissionModel,
  ) {
    super();
  }

  async findAll(): Promise<Permission[]> {
    const models = await this.permissionModel.findAll({
      order: [['code', 'ASC']],
    });
    return models.map((model) => this.toDomain(model));
  }

  async findByCodes(codes: PermissionCode[]): Promise<Permission[]> {
    if (codes.length === 0) {
      return [];
    }
    const models = await this.permissionModel.findAll({
      where: { code: codes },
    });
    return models.map((model) => this.toDomain(model));
  }

  private toDomain(model: PermissionModel): Permission {
    return Permission.fromPersistence({
      id: model.id,
      code: model.code,
      displayName: model.displayName,
      description: model.description,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
    });
  }
}
