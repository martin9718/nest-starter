import { Module } from '@nestjs/common';
import { SecurityModule } from '../../shared/infrastructure/security/security.module';
import { AuthModule as AuthInfrastructureModule } from '../../shared/infrastructure/auth/auth.module';
import { UsersModule } from '../users/users.module';
import { LoginUseCase } from './application/login.use-case';
import { LoginController } from './infrastructure/http/controllers/login.controller';

@Module({
  imports: [UsersModule, SecurityModule, AuthInfrastructureModule],
  controllers: [LoginController],
  providers: [LoginUseCase],
})
export class AuthModule {}
