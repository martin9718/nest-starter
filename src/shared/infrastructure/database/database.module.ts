import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { databaseConfig } from '../../config/database.config';
import { SequelizeConfigService } from './sequelize-config.service';

@Module({
  imports: [
    SequelizeModule.forRootAsync({
      imports: [ConfigModule.forFeature(databaseConfig)],
      useClass: SequelizeConfigService,
    }),
  ],
})
export class DatabaseModule {}
