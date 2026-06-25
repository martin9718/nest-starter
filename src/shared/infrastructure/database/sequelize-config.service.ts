import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import {
  SequelizeModuleOptions,
  SequelizeOptionsFactory,
} from '@nestjs/sequelize';
import { databaseConfig } from '../../config/database.config';

@Injectable()
export class SequelizeConfigService implements SequelizeOptionsFactory {
  constructor(
    @Inject(databaseConfig.KEY)
    private readonly config: ConfigType<typeof databaseConfig>,
  ) {}

  createSequelizeOptions(): SequelizeModuleOptions {
    return {
      dialect: 'postgres',
      host: this.config.host,
      port: this.config.port,
      username: this.config.username,
      password: this.config.password,
      database: this.config.database,
      autoLoadModels: true,
      synchronize: this.config.synchronize,
      logging: this.config.logging ? console.log : false,
      ...(this.config.ssl && {
        dialectOptions: {
          ssl: { require: true, rejectUnauthorized: false },
        },
      }),
    };
  }
}
