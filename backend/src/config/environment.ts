import { z } from 'zod';

const port = z.coerce.number().int().min(1).max(65535);
const mapsQuota = z.preprocess(
  (value) => value === '' ? undefined : value,
  z.coerce.number().int().min(1).max(1000).optional(),
);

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
  AUTH_JWT_SECRET: z.preprocess(
    (value) => value === '' ? undefined : value,
    z.string().regex(/^[0-9a-f]{64}$/).optional(),
  ),
  RESEND_API_KEY: z.preprocess(
    (value) => value === '' ? undefined : value,
    z.string().regex(/^re_[A-Za-z0-9_-]+$/).optional(),
  ),
  AUTH_MAIL_FROM: z.preprocess(
    (value) => value === '' ? undefined : value,
    z.email().optional(),
  ),
  GOOGLE_MAPS_SERVER_API_KEY: z.preprocess(
    (value) => value === '' ? undefined : value,
    z.string().regex(/^AIza[A-Za-z0-9_-]{35}$/).optional(),
  ),
  GOOGLE_MAPS_AUTOCOMPLETE_RPM: mapsQuota,
  GOOGLE_MAPS_DETAILS_RPM: mapsQuota,
  GOOGLE_MAPS_ROUTES_RPM: mapsQuota,
  GOOGLE_MAPS_GEOCODING_RPM: mapsQuota,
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
