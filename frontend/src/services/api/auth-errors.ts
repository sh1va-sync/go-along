export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`Request returned HTTP ${status}`);
  }
}

export function authError(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.status === 429) return 'Too many attempts. Wait a minute and try again.';
    if (error.status === 503) return 'This service is temporarily unavailable. Try again later.';
    if (error.status === 403) return 'This browser could not connect securely. Check the app URL and try again.';
  }
  if (error instanceof TypeError) return 'Could not reach goAlong. Check your connection and try again.';
  return fallback;
}
