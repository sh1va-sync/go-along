import assert from 'node:assert/strict';
import test from 'node:test';
import { apiBaseUrl } from '../src/services/api/config.ts';

test('accepts an explicit local API endpoint', () => {
  assert.equal(apiBaseUrl('http://127.0.0.1:3000/api/v1'), 'http://127.0.0.1:3000/api/v1');
});

test('rejects missing, insecure remote, and wrong-prefix endpoints', () => {
  assert.throws(() => apiBaseUrl(undefined));
  assert.throws(() => apiBaseUrl('http://example.com/api/v1'));
  assert.throws(() => apiBaseUrl('https://user:secret@example.com/api/v1'));
  assert.throws(() => apiBaseUrl('https://example.com/api/v1?token=secret'));
  assert.throws(() => apiBaseUrl('https://example.com/api/v2'));
});
