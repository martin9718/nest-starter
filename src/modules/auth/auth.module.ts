import { Module } from '@nestjs/common';
import { SecurityModule } from '../../shared/infrastructure/security/security.module';
import { AuthModule as AuthInfrastructureModule } from '../../shared/infrastructure/auth/auth.module';
import { RolesModule } from '../roles/roles.module';
import { UsersModule } from '../users/users.module';
import { GetMeUseCase } from './application/get-me.use-case';
import { LoginUseCase } from './application/login.use-case';
import { LoginController } from './infrastructure/http/controllers/login.controller';
import { MeController } from './infrastructure/http/controllers/me.controller';

@Module({
  imports: [UsersModule, RolesModule, SecurityModule, AuthInfrastructureModule],
  controllers: [LoginController, MeController],
  providers: [LoginUseCase, GetMeUseCase],
})
export class AuthModule {}
