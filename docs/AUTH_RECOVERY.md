# Email verification and password recovery

Run the P2-T2 migration before enabling recovery. For mail delivery, set RESEND_API_KEY and AUTH_MAIL_FROM in the private backend environment. AUTH_MAIL_FROM must be an address on a sender domain authorized by the provider. Use a key with sending access. See the [Resend Send Email API](https://resend.com/docs/api-reference/emails/send-email).

All paths below use the /api/v1/auth prefix. Send JSON bodies over HTTPS when testing outside loopback.

| POST endpoint | JSON body | Success |
| --- | --- | --- |
| /resend-verification | email | 202 |
| /verify-email | token | 204 |
| /forgot-password | email | 202 |
| /reset-password | token, password | 204 |

Registration queues an initial verification email when mail is configured and the queue has capacity. The account starts unverified. Verification and reset emails contain a code for the corresponding endpoint. Verification codes last 24 hours and reset codes last 30 minutes. Use each code once. Reset accepts the registration password policy of 12 to 128 characters and revokes every current session. Invalid, expired, replaced, used, or wrong-purpose codes return 400.

Resend and forgot return an empty 202 for eligible, unknown, disabled, or rate-suppressed addresses. A verified address also receives the same resend response. Each address and purpose can be issued one code per minute and five per hour. The route throttle also limits each requester to five resend or forgot requests per minute per route. A replacement invalidates the previous code. Global mail unavailability or queue saturation returns 503 from both request endpoints.

Delivery uses a bounded in-process queue so provider response time and account lookup stay off the HTTP response path. A restart can lose queued work. Provider failures are logged without request parameters, credentials, addresses, or codes. A 202 confirms queuing, and delivery can be re-requested after the cooldown. The test environment disables outbound mail. The registration API retains its existing duplicate-account 409 contract.

## Manual delivery check

Use a migrated isolated database, a disposable address you control and an existing authorized sender configuration. Register the address and confirm that it receives a code. Submit the code to /verify-email and submit it again to check the 400 response. Create two sessions, request password recovery, and reset with the new code. Confirm both refresh tokens fail, the old password fails, and the replacement password signs in. Keep codes and tokens out of screenshots and shared logs. The recipient-facing email and the production provider response still require a live check.
