import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { PermissionRepository } from './domain/permission.repository';
import { PermissionModel } from './infrastructure/persistence/models/permission.model';
import { SequelizePermissionRepository } from './infrastructure/persistence/sequelize-permission.repository';

@Module({
  imports: [SequelizeModule.forFeature([PermissionModel])],
  providers: [
    { provide: PermissionRepository, useClass: SequelizePermissionRepository },
  ],
  exports: [PermissionRepository],
})
export class PermissionsModule {}
