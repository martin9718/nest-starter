import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { MailModule } from '../../shared/infrastructure/mail/mail.module';
import { SecurityModule } from '../../shared/infrastructure/security/security.module';
import { StorageModule } from '../../shared/infrastructure/storage/storage.module';
import { RolesModule } from '../roles/roles.module';
import { CreateUserUseCase } from './application/create-user.use-case';
import { DeleteUserUseCase } from './application/delete-user.use-case';
import { GetUserUseCase } from './application/get-user.use-case';
import { ListUsersUseCase } from './application/list-users.use-case';
import { UpdateUserAvatarUseCase } from './application/update-user-avatar.use-case';
import { UpdateUserUseCase } from './application/update-user.use-case';
import { UserRepository } from './domain/user.repository';
import { CreateUserController } from './infrastructure/http/controllers/create-user.controller';
import { DeleteUserController } from './infrastructure/http/controllers/delete-user.controller';
import { GetUserController } from './infrastructure/http/controllers/get-user.controller';
import { ListUsersController } from './infrastructure/http/controllers/list-users.controller';
import { UpdateUserAvatarController } from './infrastructure/http/controllers/update-user-avatar.controller';
import { UpdateUserController } from './infrastructure/http/controllers/update-user.controller';
import { SequelizeUserRepository } from './infrastructure/persistence/sequelize-user.repository';
import { UserModel } from './infrastructure/persistence/models/user.model';

@Module({
  imports: [
    SequelizeModule.forFeature([UserModel]),
    SecurityModule,
    StorageModule,
    MailModule,
    RolesModule,
  ],
  controllers: [
    CreateUserController,
    ListUsersController,
    GetUserController,
    UpdateUserController,
    UpdateUserAvatarController,
    DeleteUserController,
  ],
  providers: [
    { provide: UserRepository, useClass: SequelizeUserRepository },
    CreateUserUseCase,
    ListUsersUseCase,
    GetUserUseCase,
    UpdateUserUseCase,
    UpdateUserAvatarUseCase,
    DeleteUserUseCase,
  ],
  exports: [UserRepository],
})
export class UsersModule {}
