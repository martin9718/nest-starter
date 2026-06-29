import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { PermissionModel } from '../permissions/infrastructure/persistence/models/permission.model';
import { RolePermissionModel } from '../roles/infrastructure/persistence/models/role-permission.model';
import { RoleModel } from '../roles/infrastructure/persistence/models/role.model';
import { AccessControlRepository } from './domain/access-control.repository';
import { SequelizeAccessControlRepository } from './infrastructure/persistence/sequelize-access-control.repository';
import { UserPermissionModel } from './infrastructure/persistence/models/user-permission.model';
import { UserRoleModel } from './infrastructure/persistence/models/user-role.model';

@Module({
  imports: [
    SequelizeModule.forFeature([
      UserRoleModel,
      UserPermissionModel,
      RoleModel,
      RolePermissionModel,
      PermissionModel,
    ]),
  ],
  providers: [
    {
      provide: AccessControlRepository,
      useClass: SequelizeAccessControlRepository,
    },
  ],
  exports: [AccessControlRepository],
})
export class AccessControlModule {}
