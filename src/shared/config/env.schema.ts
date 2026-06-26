import { z } from 'zod';

// z.coerce.boolean() treats any non-empty string as true ("false" -> true), so
// env booleans need an explicit string-to-boolean mapping instead.
const envBool = (defaultValue: boolean) =>
  z
    .enum(['true', 'false'])
    .default(defaultValue ? 'true' : 'false')
    .transform((value) => value === 'true');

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
    JWT_ENCRYPTION_KEY: z.preprocess(
      (value) => (value === '' ? undefined : value),
      z.string().min(1).optional(),
    ),
  })
  .refine((env) => !env.JWT_ENCRYPTION || Boolean(env.JWT_ENCRYPTION_KEY), {
    message: 'JWT_ENCRYPTION_KEY is required when JWT_ENCRYPTION is true',
    path: ['JWT_ENCRYPTION_KEY'],
  });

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
