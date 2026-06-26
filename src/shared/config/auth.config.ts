import { registerAs } from '@nestjs/config';
import { envSchema } from './env.schema';

export const authConfig = registerAs('auth', () => {
  const env = envSchema.parse(process.env);

  return {
    secret: env.JWT_SECRET,
    expiresIn: env.JWT_EXPIRES_IN,
    refreshExpiresInDays: env.JWT_REFRESH_EXPIRES_IN_DAYS,
    encryption: env.JWT_ENCRYPTION,
    encryptionKey: env.JWT_ENCRYPTION_KEY,
  };
});
