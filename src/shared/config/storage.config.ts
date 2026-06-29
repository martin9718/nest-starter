import { registerAs } from '@nestjs/config';
import { envSchema } from './env.schema';

export const storageConfig = registerAs('storage', () => {
  const env = envSchema.parse(process.env);

  return {
    provider: env.STORAGE_PROVIDER,
    s3: {
      region: env.AWS_REGION,
      bucket: env.AWS_S3_BUCKET,
      accessKeyId: env.AWS_ACCESS_KEY_ID,
      secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
    },
    local: {
      path: env.LOCAL_STORAGE_PATH,
      url: env.LOCAL_STORAGE_URL,
    },
  };
});
