import { z } from 'zod';
import { apiBaseUrl } from './config';

const readinessDto = z.object({ status: z.literal('ok'), database: z.literal('up'), postgis: z.literal('enabled') });
export type ReadinessDto = z.infer<typeof readinessDto>;

export async function fetchReadiness(): Promise<ReadinessDto> {
  const baseUrl = apiBaseUrl(process.env.EXPO_PUBLIC_API_BASE_URL);
  const response = await fetch(`${baseUrl}/health/ready`, {
    method: 'GET',
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) throw new Error(`Backend readiness returned HTTP ${response.status}`);
  return readinessDto.parse(await response.json());
}
