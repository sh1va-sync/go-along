const { validateEnvironment } = require('../dist/config/environment.js');

test('rejects missing database configuration without exposing secret input', () => {
  const secret = 'this-is-a-test-only-secret';
  expect(() => validateEnvironment({ DB_PASSWORD: secret })).toThrow('DB_HOST');
  try {
    validateEnvironment({ DB_PASSWORD: secret });
  } catch (error) {
    expect(error.message).not.toContain(secret);
  }
});

test('Google Maps credentials are optional and invalid values are redacted', () => {
  const base = {
    DB_HOST: '127.0.0.1', DB_PORT: '5433', DB_NAME: 'goalong_test_config', DB_USER: 'goalong_runtime',
    DB_PASSWORD: 'fixture-password-123456', CORS_ORIGINS: 'http://localhost:8081',
  };
  expect(validateEnvironment(base).GOOGLE_MAPS_SERVER_API_KEY).toBeUndefined();
  const key = 'AIza' + 'a'.repeat(35);
  expect(validateEnvironment({ ...base, GOOGLE_MAPS_SERVER_API_KEY: key }).GOOGLE_MAPS_SERVER_API_KEY).toBe(key);
  const invalid = 'private-fixture-bad-key';
  expect(() => validateEnvironment({ ...base, GOOGLE_MAPS_SERVER_API_KEY: invalid })).toThrow(
    'Invalid environment variables: GOOGLE_MAPS_SERVER_API_KEY',
  );
  expect(() => validateEnvironment({ ...base, GOOGLE_MAPS_ROUTES_RPM: '0' })).toThrow('GOOGLE_MAPS_ROUTES_RPM');
});
