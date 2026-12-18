import { ApiError } from './auth-errors';
import { apiBaseUrl } from './config';

export async function apiRequest(path: string, init: RequestInit = {}, token?: string) {
  const response = await fetch(apiBaseUrl(process.env.EXPO_PUBLIC_API_BASE_URL) + path, {
    ...init,
    credentials: 'omit',
    headers: {
      Accept: 'application/json', ...init.headers,
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
  });
  if (!response.ok) throw new ApiError(response.status);
  return response;
}

export function jsonBody(method: string, body: object): RequestInit {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}

export async function readPhoto(response: Response): Promise<string> {
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Photo could not be read'));
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Photo could not be read'));
    };
    reader.readAsDataURL(blob);
  });
}
