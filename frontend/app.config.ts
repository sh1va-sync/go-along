import type { ConfigContext, ExpoConfig } from 'expo/config';

function optionalKey(env: NodeJS.ProcessEnv, name: string): string | undefined {
  const value = env[name]?.trim();
  if (!value) return undefined;
  if (!/^AIza[A-Za-z0-9_-]{35}$/.test(value)) throw new Error('Invalid Google Maps configuration: ' + name);
  return value;
}

export function configureGoogleMaps(config: ExpoConfig, env: NodeJS.ProcessEnv = process.env): ExpoConfig {
  const android = optionalKey(env, 'GOOGLE_MAPS_ANDROID_API_KEY');
  const ios = optionalKey(env, 'GOOGLE_MAPS_IOS_API_KEY');
  const web = optionalKey(env, 'EXPO_PUBLIC_GOOGLE_MAPS_WEB_API_KEY');
  const keys = [android, ios, web].filter(Boolean);
  if (new Set(keys).size !== keys.length) throw new Error('Configure distinct Android, iOS and web Google Maps keys');
  return {
    ...config,
    plugins: [
      ...(config.plugins ?? []),
      ['react-native-maps', {
        ...(android ? { androidGoogleMapsApiKey: android } : {}),
        ...(ios ? { iosGoogleMapsApiKey: ios } : {}),
      }],
    ],
  };
}

export default ({ config }: ConfigContext): ExpoConfig => {
  if (!config.name || !config.slug) throw new Error('Expo app name and slug are required');
  return configureGoogleMaps({ ...config, name: config.name, slug: config.slug });
};
