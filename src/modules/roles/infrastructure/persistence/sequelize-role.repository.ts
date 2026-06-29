import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { FindAndCountOptions, Op, Order, WhereOptions } from 'sequelize';
import type { PermissionCode } from '../../../../shared/infrastructure/auth/permissions/permissions.constants';
import { Paginated } from '../../../../shared/pagination/paginated';
import { PermissionModel } from '../../../permissions/infrastructure/persistence/models/permission.model';
import { FindAllRolesParams } from '../../domain/types/find-all-roles-params';
import { Role } from '../../domain/role.entity';
import { RoleRepository } from '../../domain/role.repository';
import { RolePermissionModel } from './models/role-permission.model';
import { RoleModel } from './models/role.model';

@Injectable()
export class SequelizeRoleRepository extends RoleRepository {
  constructor(
    @InjectModel(RoleModel) private readonly roleModel: typeof RoleModel,
    @InjectModel(RolePermissionModel)
    private readonly rolePermissionModel: typeof RolePermissionModel,
    @InjectModel(PermissionModel)
    private readonly permissionModel: typeof PermissionModel,
  ) {
    super();
  }

  async create(role: Role): Promise<Role> {
    await this.roleModel.create({
      id: role.id,
      name: role.name,
      displayName: role.displayName,
      description: role.description,
      isActive: role.isActive,
    });
    await this.replacePermissions(role.id, role.permissions);
    return role;
  }

  async update(role: Role): Promise<void> {
    await this.roleModel.update(
      {
        name: role.name,
        displayName: role.displayName,
        description: role.description,
        isActive: role.isActive,
      },
      { where: { id: role.id } },
    );
    await this.replacePermissions(role.id, role.permissions);
  }

  async findById(id: string): Promise<Role | null> {
    const model = await this.roleModel.findByPk(id);
    if (!model) {
      return null;
    }
    const codesByRole = await this.loadPermissionCodes([id]);
    return this.toDomain(model, codesByRole.get(id) ?? []);
  }

  async findByName(name: string): Promise<Role | null> {
    const model = await this.roleModel.findOne({ where: { name } });
    if (!model) {
      return null;
    }
    const codesByRole = await this.loadPermissionCodes([model.id]);
    return this.toDomain(model, codesByRole.get(model.id) ?? []);
  }

  async findAll({
    page,
    limit,
    paginate,
    sortBy,
    sortOrder,
    search,
  }: FindAllRolesParams): Promise<Paginated<Role>> {
    const where: WhereOptions = search
      ? { name: { [Op.iLike]: `%${search}%` } }
      : {};

    const order: Order = [[sortBy ?? 'createdAt', sortOrder ?? 'DESC']];

    const options: FindAndCountOptions = { where, order };
    if (paginate !== false) {
      options.offset = (page - 1) * limit;
      options.limit = limit;
    }

    const { rows, count } = await this.roleModel.findAndCountAll(options);
    const codesByRole = await this.loadPermissionCodes(rows.map((r) => r.id));
    return {
      data: rows.map((model) =>
        this.toDomain(model, codesByRole.get(model.id) ?? []),
      ),
      total: count,
      page,
      limit,
    };
  }

  async delete(id: string): Promise<void> {
    await this.roleModel.destroy({ where: { id } });
  }

  private async replacePermissions(
    roleId: string,
    codes: PermissionCode[],
  ): Promise<void> {
    await this.rolePermissionModel.destroy({ where: { roleId } });
    if (codes.length === 0) {
      return;
    }
    const permissionIds = await this.resolvePermissionIds(codes);
    const grantedAt = new Date();
    await this.rolePermissionModel.bulkCreate(
      permissionIds.map((permissionId) => ({
        roleId,
        permissionId,
        grantedAt,
      })),
    );
  }

  private async resolvePermissionIds(
    codes: PermissionCode[],
  ): Promise<string[]> {
    const permissions = await this.permissionModel.findAll({
      where: { code: codes },
    });
    return permissions.map((permission) => permission.id);
  }

  private async loadPermissionCodes(
    roleIds: string[],
  ): Promise<Map<string, PermissionCode[]>> {
    const codesByRole = new Map<string, PermissionCode[]>();
    if (roleIds.length === 0) {
      return codesByRole;
    }

    const links = await this.rolePermissionModel.findAll({
      where: { roleId: roleIds },
    });
    if (links.length === 0) {
      return codesByRole;
    }

    const permissionIds = [...new Set(links.map((link) => link.permissionId))];
    const permissions = await this.permissionModel.findAll({
      where: { id: permissionIds },
    });
    const codeById = new Map(permissions.map((p) => [p.id, p.code]));

    for (const link of links) {
      const code = codeById.get(link.permissionId);
      if (!code) {
        continue;
      }
      const codes = codesByRole.get(link.roleId) ?? [];
      codes.push(code);
      codesByRole.set(link.roleId, codes);
    }

    return codesByRole;
  }

  private toDomain(model: RoleModel, permissions: PermissionCode[]): Role {
    return Role.fromPersistence({
      id: model.id,
      name: model.name,
      displayName: model.displayName,
      description: model.description,
      permissions,
      isActive: model.isActive,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
    });
  }
}
