import { registerAs } from '@nestjs/config';
import { envSchema } from './env.schema';

export const databaseConfig = registerAs('database', () => {
  const env = envSchema.parse(process.env);

  return {
    host: env.DB_HOST,
    port: env.DB_PORT,
    username: env.DB_USERNAME,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    ssl: env.DB_SSL,
    synchronize: env.DB_SYNCHRONIZE,
    logging: env.DB_LOGGING,
  };
});
