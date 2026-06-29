import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import type { PermissionCode } from '../../../../shared/infrastructure/auth/permissions/permissions.constants';
import { PermissionModel } from '../../../permissions/infrastructure/persistence/models/permission.model';
import { RolePermissionModel } from '../../../roles/infrastructure/persistence/models/role-permission.model';
import { RoleModel } from '../../../roles/infrastructure/persistence/models/role.model';
import { AccessControlRepository } from '../../domain/access-control.repository';
import { UserPermissionModel } from './models/user-permission.model';
import { UserRoleModel } from './models/user-role.model';

@Injectable()
export class SequelizeAccessControlRepository extends AccessControlRepository {
  constructor(
    @InjectModel(UserRoleModel)
    private readonly userRoleModel: typeof UserRoleModel,
    @InjectModel(UserPermissionModel)
    private readonly userPermissionModel: typeof UserPermissionModel,
    @InjectModel(RoleModel) private readonly roleModel: typeof RoleModel,
    @InjectModel(RolePermissionModel)
    private readonly rolePermissionModel: typeof RolePermissionModel,
    @InjectModel(PermissionModel)
    private readonly permissionModel: typeof PermissionModel,
  ) {
    super();
  }

  async resolveEffectivePermissions(userId: string): Promise<PermissionCode[]> {
    const rolePermissionIds = await this.permissionIdsFromActiveRoles(userId);

    const overrides = await this.userPermissionModel.findAll({
      where: { userId },
    });
    const allowIds = overrides
      .filter((o) => o.effect === 'ALLOW')
      .map((o) => o.permissionId);
    const denyIds = new Set(
      overrides.filter((o) => o.effect === 'DENY').map((o) => o.permissionId),
    );

    const effectiveIds = new Set([...rolePermissionIds, ...allowIds]);
    for (const denied of denyIds) {
      effectiveIds.delete(denied);
    }

    if (effectiveIds.size === 0) {
      return [];
    }

    const permissions = await this.permissionModel.findAll({
      where: { id: [...effectiveIds] },
    });
    return permissions.map((permission) => permission.code);
  }

  private async permissionIdsFromActiveRoles(
    userId: string,
  ): Promise<string[]> {
    const userRoles = await this.userRoleModel.findAll({ where: { userId } });
    const roleIds = userRoles.map((ur) => ur.roleId);
    if (roleIds.length === 0) {
      return [];
    }

    const activeRoles = await this.roleModel.findAll({
      where: { id: roleIds, isActive: true },
    });
    const activeRoleIds = activeRoles.map((role) => role.id);
    if (activeRoleIds.length === 0) {
      return [];
    }

    const rolePermissions = await this.rolePermissionModel.findAll({
      where: { roleId: activeRoleIds },
    });
    return rolePermissions.map((rp) => rp.permissionId);
  }
}
