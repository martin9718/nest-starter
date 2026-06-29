import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { CreateRoleUseCase } from './application/create-role.use-case';
import { DeleteRoleUseCase } from './application/delete-role.use-case';
import { GetRoleUseCase } from './application/get-role.use-case';
import { ListRolesUseCase } from './application/list-roles.use-case';
import { UpdateRoleUseCase } from './application/update-role.use-case';
import { RoleRepository } from './domain/role.repository';
import { CreateRoleController } from './infrastructure/http/controllers/create-role.controller';
import { DeleteRoleController } from './infrastructure/http/controllers/delete-role.controller';
import { GetRoleController } from './infrastructure/http/controllers/get-role.controller';
import { ListRolesController } from './infrastructure/http/controllers/list-roles.controller';
import { UpdateRoleController } from './infrastructure/http/controllers/update-role.controller';
import { SequelizeRoleRepository } from './infrastructure/persistence/sequelize-role.repository';
import { PermissionModel } from '../permissions/infrastructure/persistence/models/permission.model';
import { RolePermissionModel } from './infrastructure/persistence/models/role-permission.model';
import { RoleModel } from './infrastructure/persistence/models/role.model';

@Module({
  imports: [
    SequelizeModule.forFeature([
      RoleModel,
      RolePermissionModel,
      PermissionModel,
    ]),
  ],
  controllers: [
    CreateRoleController,
    ListRolesController,
    GetRoleController,
    UpdateRoleController,
    DeleteRoleController,
  ],
  providers: [
    { provide: RoleRepository, useClass: SequelizeRoleRepository },
    CreateRoleUseCase,
    ListRolesUseCase,
    GetRoleUseCase,
    UpdateRoleUseCase,
    DeleteRoleUseCase,
  ],
  exports: [RoleRepository],
})
export class RolesModule {}
