import { Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { appConfig } from './shared/config/app.config';
import { storageConfig } from './shared/config/storage.config';
import { validateEnv } from './shared/config/env.schema';
import { AccessControlModule } from './modules/access-control/access-control.module';
import { AuthModule } from './modules/auth/auth.module';
import { PermissionsModule } from './modules/permissions/permissions.module';
import { RolesModule } from './modules/roles/roles.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule as AuthInfrastructureModule } from './shared/infrastructure/auth/auth.module';
import { DatabaseModule } from './shared/infrastructure/database/database.module';
import { AllExceptionsFilter } from './shared/infrastructure/http/filters/all-exceptions.filter';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
      load: [appConfig, storageConfig],
    }),
    DatabaseModule,
    AuthInfrastructureModule,
    PermissionsModule,
    UsersModule,
    RolesModule,
    AccessControlModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    },
  ],
})
export class AppModule {}
