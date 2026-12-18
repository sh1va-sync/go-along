import assert from 'node:assert/strict';
import test from 'node:test';
import { configureGoogleMaps } from '../app.config.ts';
import { webMapsKey } from '../src/services/maps/config.ts';

const config = { name: 'Fixture', slug: 'fixture', plugins: ['expo-router'] };
const android = 'AIza' + 'a'.repeat(35);
const ios = 'AIza' + 'b'.repeat(35);
const web = 'AIza' + 'c'.repeat(35);

test('native plugin accepts distinct client keys while preserving existing plugins and omitting server credentials', () => {
  const server = 'AIza' + 'd'.repeat(35);
  const result = configureGoogleMaps(config, {
    GOOGLE_MAPS_ANDROID_API_KEY: android, GOOGLE_MAPS_IOS_API_KEY: ios,
    EXPO_PUBLIC_GOOGLE_MAPS_WEB_API_KEY: web, GOOGLE_MAPS_SERVER_API_KEY: server,
  });
  assert.deepEqual(result.plugins, [
    'expo-router', ['react-native-maps', { androidGoogleMapsApiKey: android, iosGoogleMapsApiKey: ios }],
  ]);
  assert.ok(!JSON.stringify(result).includes(server));
  assert.ok(!JSON.stringify(result).includes(web));
  assert.equal(webMapsKey(web), web);
});

test('missing keys leave configuration usable and invalid or duplicate client keys fail safely', () => {
  assert.deepEqual(configureGoogleMaps(config, {}).plugins, ['expo-router', ['react-native-maps', {}]]);
  assert.equal(webMapsKey(''), undefined);
  assert.throws(() => configureGoogleMaps(config, { GOOGLE_MAPS_ANDROID_API_KEY: android, GOOGLE_MAPS_IOS_API_KEY: android }), /distinct/);
  assert.throws(() => configureGoogleMaps(config, { GOOGLE_MAPS_ANDROID_API_KEY: 'invalid' }), /GOOGLE_MAPS_ANDROID_API_KEY/);
  assert.throws(() => webMapsKey('invalid'), /EXPO_PUBLIC_GOOGLE_MAPS_WEB_API_KEY/);
});
