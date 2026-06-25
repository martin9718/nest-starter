import { z } from 'zod';

// z.coerce.boolean() treats any non-empty string as true ("false" -> true), so
// env booleans need an explicit string-to-boolean mapping instead.
const envBool = (defaultValue: boolean) =>
  z
    .enum(['true', 'false'])
    .default(defaultValue ? 'true' : 'false')
    .transform((value) => value === 'true');

export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  APP_URL: z.url().default('http://localhost:3000'),

  DB_HOST: z.string().min(1).default('localhost'),
  DB_PORT: z.coerce.number().int().positive().default(5432),
  DB_USERNAME: z.string().min(1).default('postgres'),
  DB_PASSWORD: z.string().min(1).default('postgres'),
  DB_NAME: z.string().min(1).default('nest-starter'),
  DB_SSL: envBool(false),
  DB_SYNCHRONIZE: envBool(false),
  DB_LOGGING: envBool(false),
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
