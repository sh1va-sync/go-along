import assert from 'node:assert/strict';
import test from 'node:test';
import { ResendRecoveryMail } from '../dist/modules/auth/recovery-mail.js';

test('Resend adapter sends plain text and treats provider rejection as failure', async (t) => {
  const config = {
    get: (key) => ({
      NODE_ENV: 'development',
      RESEND_API_KEY: 're_isolated_fixture',
      AUTH_MAIL_FROM: 'sender@example.com',
    })[key],
  };
  let status = 200;
  const outbound = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status }));
  const mail = new ResendRecoveryMail(config);
  const code = 'isolated_fixture_code';
  await mail.send('recipient@example.com', 'password_reset', code);
  assert.equal(outbound.mock.callCount(), 1);
  const [url, options] = outbound.mock.calls[0].arguments;
  assert.equal(url, 'https://api.resend.com/emails');
  assert.equal(options.method, 'POST');
  const body = JSON.parse(options.body);
  assert.deepEqual(body.to, ['recipient@example.com']);
  assert.ok(body.text.includes(code), 'Email must contain the code');
  assert.equal(body.html, undefined);
  status = 429;
  await assert.rejects(mail.send('recipient@example.com', 'email_verification', code), /HTTP 429/);
});
