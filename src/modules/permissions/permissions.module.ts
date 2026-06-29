import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ListPermissionsUseCase } from './application/list-permissions.use-case';
import { PermissionRepository } from './domain/permission.repository';
import { ListPermissionsController } from './infrastructure/http/controllers/list-permissions.controller';
import { PermissionModel } from './infrastructure/persistence/models/permission.model';
import { SequelizePermissionRepository } from './infrastructure/persistence/sequelize-permission.repository';

@Module({
  imports: [SequelizeModule.forFeature([PermissionModel])],
  controllers: [ListPermissionsController],
  providers: [
    { provide: PermissionRepository, useClass: SequelizePermissionRepository },
    ListPermissionsUseCase,
  ],
  exports: [PermissionRepository],
})
export class PermissionsModule {}
