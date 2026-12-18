/**
 * The Maps JavaScript API loader in P3-T1 will use this browser-restricted key.
 * Missing credentials leave map display unavailable.
 */
export function webMapsKey(raw = process.env.EXPO_PUBLIC_GOOGLE_MAPS_WEB_API_KEY): string | undefined {
  const value = raw?.trim();
  if (!value) return undefined;
  if (!/^AIza[A-Za-z0-9_-]{35}$/.test(value)) throw new Error('Invalid EXPO_PUBLIC_GOOGLE_MAPS_WEB_API_KEY');
  return value;
}
