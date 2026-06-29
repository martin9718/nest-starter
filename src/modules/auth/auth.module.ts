import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { SecurityModule } from '../../shared/infrastructure/security/security.module';
import { AuthModule as AuthInfrastructureModule } from '../../shared/infrastructure/auth/auth.module';
import { authConfig } from '../../shared/config/auth.config';
import { AccessControlModule } from '../access-control/access-control.module';
import { UsersModule } from '../users/users.module';
import { AuthSessionService } from './application/auth-session.service';
import { GetMeUseCase } from './application/get-me.use-case';
import { LoginUseCase } from './application/login.use-case';
import { LogoutUseCase } from './application/logout.use-case';
import { RefreshTokenUseCase } from './application/refresh-token.use-case';
import { RefreshTokenRepository } from './domain/refresh-token.repository';
import { LoginController } from './infrastructure/http/controllers/login.controller';
import { LogoutController } from './infrastructure/http/controllers/logout.controller';
import { MeController } from './infrastructure/http/controllers/me.controller';
import { RefreshTokenController } from './infrastructure/http/controllers/refresh-token.controller';
import { RefreshTokenModel } from './infrastructure/persistence/models/refresh-token.model';
import { SequelizeRefreshTokenRepository } from './infrastructure/persistence/sequelize-refresh-token.repository';

@Module({
  imports: [
    UsersModule,
    AccessControlModule,
    SecurityModule,
    AuthInfrastructureModule,
    ConfigModule.forFeature(authConfig),
    SequelizeModule.forFeature([RefreshTokenModel]),
  ],
  controllers: [
    LoginController,
    RefreshTokenController,
    LogoutController,
    MeController,
  ],
  providers: [
    {
      provide: RefreshTokenRepository,
      useClass: SequelizeRefreshTokenRepository,
    },
    AuthSessionService,
    LoginUseCase,
    RefreshTokenUseCase,
    LogoutUseCase,
    GetMeUseCase,
  ],
})
export class AuthModule {}
