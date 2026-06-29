import { registerAs } from '@nestjs/config';
import { envSchema } from './env.schema';

export const mailConfig = registerAs('mail', () => {
  const env = envSchema.parse(process.env);

  return {
    host: env.MAIL_HOST,
    port: env.MAIL_PORT,
    secure: env.MAIL_SECURE,
    user: env.MAIL_USER,
    password: env.MAIL_PASSWORD,
    from: env.MAIL_FROM,
  };
});
