import { registerAs } from '@nestjs/config';
import { envSchema } from './env.schema';

export const appConfig = registerAs('app', () => {
  const env = envSchema.parse(process.env);

  return {
    nodeEnv: env.NODE_ENV,
    port: env.PORT,
    url: env.APP_URL,
  };
});
