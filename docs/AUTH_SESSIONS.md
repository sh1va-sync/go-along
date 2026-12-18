# Login and sessions

P2-T1 implements four POST endpoints under /api/v1/auth. Run the explicit migration before enabling sessions. Set AUTH_JWT_SECRET in the private backend environment to 32 cryptographically random bytes encoded as 64 lowercase hex characters. Keep the key stable across restarts and consistent across instances of the same environment. With no key, login and refresh return 503 and the access guard denies authentication.

| Endpoint | Request | Success |
| --- | --- | --- |
| /login | JSON email and password | 200 with accessToken and expiresIn (300 seconds) |
| /refresh | Native JSON refreshToken or web cookie with an empty JSON body | 200 with a new access token and rotated refresh credential |
| /logout | Native JSON refreshToken or web cookie with an empty JSON body | 204 and revocation of the corresponding session |
| /logout-all | Authorization: Bearer with an active access token | 204 and revocation of all sessions for that account |

Native login and refresh also return refreshToken. The Expo session API stores it in SecureStore and returns only the access token and lifetime to its caller. Hold access tokens in memory. Call refresh on session restoration. Call logout or logoutAll to revoke remotely and clear local credentials. Treat a storage or network failure as an error. An ambiguous refresh failure may require signing in again because retrying a consumed token revokes the session.

On web, send credentials with login, refresh, logout and logout-all, X-goAlong-CSRF: 1, and a browser Origin that matches CORS_ORIGINS exactly. Browser refresh and logout use the server-managed, host-only Secure HttpOnly SameSite=Strict cookie scoped to /api/v1/auth. Serve the frontend and API over HTTPS on the same site. Use a consistent hostname for local testing and HTTPS for browser acceptance checks. The Expo client serializes requests within the app and uses Web Locks across tabs on the same origin. Access tokens stay in memory and refresh credentials stay out of browser storage.

P2-T6 adds bearer-only active session listing and revocation of other sessions. The client omits cookies when making those requests. The existing logout actions clear the current session's credential. See [account settings](ACCOUNT_SETTINGS.md) for the new endpoints.

The 30-day refresh lifetime is absolute. PostgreSQL serializes rotation on the session row and retains hashes of consumed tokens until the session is removed. A recognized replay revokes the session. The Passport JWT guard checks the signature, issuer, audience and expiration as well as live session and account state. Login permits unverified accounts and leaves verification status unchanged. Email verification and password recovery are P2-T2.

For manual checks, use an isolated migrated database and disposable user. Use Postman without Origin, cookies or the CSRF header for the native JSON flow. Use an HTTPS browser client with the configured origin for the web flow, then inspect cookie flags, refresh after reload and logout in a second tab. On a device, exercise foreground/background restoration and confirm SecureStore is cleared after logout.
