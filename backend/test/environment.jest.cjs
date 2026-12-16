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
