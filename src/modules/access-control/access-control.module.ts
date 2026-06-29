import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { PermissionsModule } from '../permissions/permissions.module';
import { PermissionModel } from '../permissions/infrastructure/persistence/models/permission.model';
import { RolePermissionModel } from '../roles/infrastructure/persistence/models/role-permission.model';
import { RoleModel } from '../roles/infrastructure/persistence/models/role.model';
import { RolesModule } from '../roles/roles.module';
import { UsersModule } from '../users/users.module';
import { AssignRoleUseCase } from './application/assign-role.use-case';
import { GetEffectivePermissionsUseCase } from './application/get-effective-permissions.use-case';
import { ListUserOverridesUseCase } from './application/list-user-overrides.use-case';
import { ListUserRolesUseCase } from './application/list-user-roles.use-case';
import { RemovePermissionOverrideUseCase } from './application/remove-permission-override.use-case';
import { RemoveRoleUseCase } from './application/remove-role.use-case';
import { SetPermissionOverrideUseCase } from './application/set-permission-override.use-case';
import { AccessControlRepository } from './domain/access-control.repository';
import { AssignRoleController } from './infrastructure/http/controllers/assign-role.controller';
import { GetEffectivePermissionsController } from './infrastructure/http/controllers/get-effective-permissions.controller';
import { ListUserOverridesController } from './infrastructure/http/controllers/list-user-overrides.controller';
import { ListUserRolesController } from './infrastructure/http/controllers/list-user-roles.controller';
import { RemovePermissionOverrideController } from './infrastructure/http/controllers/remove-permission-override.controller';
import { RemoveRoleController } from './infrastructure/http/controllers/remove-role.controller';
import { SetPermissionOverrideController } from './infrastructure/http/controllers/set-permission-override.controller';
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
    UsersModule,
    RolesModule,
    PermissionsModule,
  ],
  controllers: [
    AssignRoleController,
    RemoveRoleController,
    ListUserRolesController,
    SetPermissionOverrideController,
    RemovePermissionOverrideController,
    ListUserOverridesController,
    GetEffectivePermissionsController,
  ],
  providers: [
    {
      provide: AccessControlRepository,
      useClass: SequelizeAccessControlRepository,
    },
    AssignRoleUseCase,
    RemoveRoleUseCase,
    ListUserRolesUseCase,
    SetPermissionOverrideUseCase,
    RemovePermissionOverrideUseCase,
    ListUserOverridesUseCase,
    GetEffectivePermissionsUseCase,
  ],
  exports: [AccessControlRepository],
})
export class AccessControlModule {}
