import { z } from 'zod';

const publicApiUrl = z.url().refine((value) => {
  const url = new URL(value);
  if (url.username || url.password || url.search || url.hash) return false;
  return url.protocol === 'https:' || (
    url.protocol === 'http:' && ['127.0.0.1', 'localhost', '10.0.2.2'].includes(url.hostname)
  );
}, 'Use a credential-free HTTPS URL or a local development host');

export function apiBaseUrl(raw: string | undefined): string {
  if (!raw) throw new Error('Set EXPO_PUBLIC_API_BASE_URL in frontend/.env');
  const value = publicApiUrl.parse(raw);
  if (!value.endsWith('/api/v1')) throw new Error('API URL must end in /api/v1');
  return value;
}
