import { z } from 'zod';

// z.coerce.boolean() treats any non-empty string as true ("false" -> true), so
// env booleans need an explicit string-to-boolean mapping instead.
const envBool = (defaultValue: boolean) =>
  z
    .enum(['true', 'false'])
    .default(defaultValue ? 'true' : 'false')
    .transform((value) => value === 'true');

// Treat empty env strings ("FOO=") as unset so optional vars stay undefined.
const optionalString = z.preprocess(
  (value) => (value === '' ? undefined : value),
  z.string().min(1).optional(),
);

export const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'production', 'test'])
      .default('development'),
    PORT: z.coerce.number().int().positive().default(3000),
    APP_URL: z.url().default('http://localhost:3000'),

    DB_HOST: z.string().min(1),
    DB_PORT: z.coerce.number().int().positive().default(5432),
    DB_USERNAME: z.string().min(1),
    DB_PASSWORD: z.string().min(1),
    DB_NAME: z.string().min(1),
    DB_SSL: envBool(false),
    DB_LOGGING: envBool(false),

    JWT_SECRET: z.string().min(1),
    JWT_EXPIRES_IN: z.string().min(1).default('15m'),
    JWT_REFRESH_EXPIRES_IN_DAYS: z.coerce.number().int().positive().default(7),
    JWT_ENCRYPTION: envBool(false),
    JWT_ENCRYPTION_KEY: optionalString,

    STORAGE_PROVIDER: z.enum(['local', 's3']).default('local'),
    AWS_ACCESS_KEY_ID: optionalString,
    AWS_SECRET_ACCESS_KEY: optionalString,
    AWS_REGION: z.string().min(1).default('us-east-1'),
    AWS_S3_BUCKET: optionalString,
    LOCAL_STORAGE_PATH: z.string().min(1).default('./storage'),
    LOCAL_STORAGE_URL: z.url().default('http://localhost:3000/storage'),

    MAIL_HOST: z.string().min(1).default('localhost'),
    MAIL_PORT: z.coerce.number().int().positive().default(1025),
    MAIL_SECURE: envBool(false),
    MAIL_USER: optionalString,
    MAIL_PASSWORD: optionalString,
    MAIL_FROM: z.string().min(1).default('Nest Starter <no-reply@nest-starter.dev>'),
  })
  .refine((env) => !env.JWT_ENCRYPTION || Boolean(env.JWT_ENCRYPTION_KEY), {
    message: 'JWT_ENCRYPTION_KEY is required when JWT_ENCRYPTION is true',
    path: ['JWT_ENCRYPTION_KEY'],
  })
  .refine(
    (env) =>
      env.STORAGE_PROVIDER !== 's3' ||
      Boolean(
        env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY && env.AWS_S3_BUCKET,
      ),
    {
      message:
        'AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY and AWS_S3_BUCKET are required when STORAGE_PROVIDER is s3',
      path: ['AWS_S3_BUCKET'],
    },
  );

export type Env = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): Env {
  const result = envSchema.safeParse(config);

  if (!result.success) {
    throw new Error(
      `\n❌ Invalid environment variables:\n${z.prettifyError(result.error)}\n`,
    );
  }

  return result.data;
}
