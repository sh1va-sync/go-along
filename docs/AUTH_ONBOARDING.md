# Auth and onboarding UI

Open / for the welcome screen, /explore to browse as a guest, or /login and /signup to use an account. The forms use the existing registration, session, recovery, and profile endpoints. Registration opens the email code screen. A returning user signs in and is directed according to the email verification and profile completion flags returned by the API. My Rides, Publish, and Messages require both flags. Profile requires a session and remains accessible during onboarding so the user can finish their details or sign out.

Use a backend with migrations 1 through 5 and a private JWT signing key. This UI requires no further migration. For email codes, enable real mail delivery as described in [recovery setup](AUTH_RECOVERY.md). On web, configure the exact frontend origin and use same-site HTTPS for acceptance testing. Local Chromium can use localhost for quick testing as described in [session setup](AUTH_SESSIONS.md). On a physical phone, use a reachable HTTPS API address.

Access tokens stay in memory. Native refresh credentials use the existing SecureStore adapter. Web uses the existing HttpOnly cookie and Web Locks. An account change message tells other tabs to clear identity and cached user data. It carries no credentials. The client serializes session mutations, shares an in-flight restoration, and refreshes before protected API calls when the access token is close to expiry. It retries one HTTP 401 after a successful refresh and verifies the account ID before retrying a protected action. A failed restoration allows retry or guest browsing. After a password reset, the server revokes affected credentials, and the client clears account state.

## Manual acceptance

1. Use an isolated migrated database and an address you control. Open / and verify that Explore stays available to guests. Open /messages directly and confirm that it routes to sign-in.
2. Register an account. Verify the email using the delivered code, sign in, and save phone, city, and language. Check that protected routes open only after both steps are complete.
3. Reload the browser, then open a second tab and repeat restoration. Sign out in one tab and confirm the other clears its private UI. Repeat on an iOS or Android device after closing and reopening the app.
4. Request a password recovery code, reset the password and check that the old password and sessions no longer work. Exercise the retry path with the API unavailable. Check focus order and field errors with keyboard and screen reader at laptop and phone widths.
