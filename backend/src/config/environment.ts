import { z } from 'zod';

const port = z.coerce.number().int().min(1).max(65535);

const originList = z.string().min(1).transform((value, context) => {
  const origins = value.split(',').map((origin) => origin.trim());
  if (origins.some((origin) => {
    try {
      return origin === '*' || new URL(origin).origin !== origin;
    } catch {
      return true;
    }
  })) {
    context.addIssue({ code: 'custom', message: 'Expected comma-separated origins' });
    return z.NEVER;
  }
  return origins;
});

export const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: port.default(3000),
  HOST: z.string().min(1).default('127.0.0.1'),
  DB_HOST: z.string().min(1),
  DB_PORT: port,
  DB_NAME: z.string().min(1),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(16),
  CORS_ORIGINS: originList,
  SWAGGER_ENABLED: z.enum(['true', 'false']).default('false').transform((value) => value === 'true'),
  THROTTLE_LIMIT: z.coerce.number().int().min(1).max(10000).default(60),
  THROTTLE_TTL_MS: z.coerce.number().int().min(1000).max(3600000).default(60000),
});

export type Environment = z.infer<typeof environmentSchema>;

export function validateEnvironment(raw: Record<string, unknown>): Environment {
  const result = environmentSchema.safeParse(raw);
  if (!result.success) {
    const names = [...new Set(result.error.issues.map((issue) => issue.path.join('.')))].join(', ');
    throw new Error(`Invalid environment variables: ${names}`);
  }
  return result.data;
}
