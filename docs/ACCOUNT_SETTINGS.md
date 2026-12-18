# Public profile and account settings

The Profile tab links to public profile preview, personal information, account settings and vehicles. Account settings are accessible to signed-in accounts during onboarding. They contain personal information and photo editing, emergency contacts, privacy and notification preferences, active sessions and account deletion requests.

Public profiles are available at `/public-profile?id=<user-uuid>` and use the existing public API projection. Hidden and unavailable profiles both return 404, including their photo route. Public fields are the resolved display name, biography, member date, email verification badge and photo. Phone, email, full name, emergency contacts, preferences and session details remain private. The owner profile now also includes nullable `customDisplayName` so clearing the field restores the first-name fallback.

Ratings, completed-ride statistics and public reviews depend on the later P7-T0 review and ride history work. Saved locations belong to P7-T1. Email verification is accessible from settings with the current account email. An email change would need a separately designed verification and session recovery contract. Optional email and push preferences are persisted now. Delivery and push-token registration belong to the notification phase.

## Session API

All paths below use the `/api/v1` prefix and bearer authentication. The existing logout and logout-all endpoints handle the current session, including clearing its web cookie or native refresh credential.

| Method and path | Contract |
| --- | --- |
| `GET /auth/sessions?limit=20&offset=0` | 200 with `items` and optional `nextOffset`. Limit 1–50. Only the owner's unexpired, unrevoked sessions. Current session comes first. |
| `DELETE /auth/sessions/:id` | 204 when an owned other session is revoked, including repeat revocation. 404 for foreign or missing IDs. 409 when targeting the current session. |

Session items contain `id`, `clientType` (`web`, `native` or `unknown` for pre-migration sessions), `createdAt`, `lastRefreshedAt`, `expiresAt` and `current`. The response projection is limited to those fields. Client type is derived from the existing login transport, and timestamps are UTC. Passport checks revocation at the next authenticated request, and refresh rejects revoked sessions. The current session uses the existing logout controls. On other devices, the UI clears the session when the server rejects its credentials.

## Deletion request API

| Method and path | Contract |
| --- | --- |
| `GET /users/me/deletion-request` | 200 with current request status. |
| `POST /users/me/deletion-request` | 200. Body contains the current `password`. A valid password records one pending request per account. Wrong password returns 403 and the route is throttled. Repeating a pending request preserves its original timestamp. |
| `DELETE /users/me/deletion-request` | 200. Cancels a pending request idempotently. |

Status contains `status` (`none`, `pending` or `cancelled`), `requestedAt` and `cancelledAt` (nullable UTC timestamps). Request and cancellation are serialized against account/session operations and scoped to the session owner. The password is verified against the existing Argon2 hash. Only request timestamps and the owner ID are stored. The account remains active and existing data is retained while pending. Users can cancel or re-submit a cancelled request.

### P7-T8 handoff

The pending row is a durable intention awaiting the account deletion and privacy closure task. Before processing pending requests, P7-T8 must define appropriate retention and deletion/anonymization for vehicles, ride and booking history, reviews, messages, reports, location records, media, preferences, emergency contacts, verification tokens and sessions. Handle active and upcoming ride commitments consistently with the ride and booking state machines. Determine whether safety evidence and legally required records need a separate restricted retention mechanism. At execution, lock and recheck the pending request, revoke sessions, prevent renewed activity, remove or anonymize data according to the approved policy, and record the outcome with an owner-safe status. The current migration provides the pending index and the per-owner request record. P7-T8 owns fulfillment, terminal states, audit and retention decisions.

## Manual acceptance

1. Apply migration 7 to a prepared isolated test database from `backend/` using `npm.cmd run migrate -- --command up --env-file ../database/.env --database goalong_test_<name>`, then start the backend with the same target.
2. Sign in and open Profile → Account settings. Edit display name, biography, personal details and photo. Clear the display name and verify the first-name fallback. Add, edit and remove an emergency contact.
3. Open the public profile link in a guest browser. Switch public visibility off and refresh. Confirm the public profile and photo are unavailable. Turn it back on and verify the updated profile. Toggle email and push preferences and reload settings.
4. Sign in on a second device or a separate browser profile. The session list should show both active sessions with the current one identified. End the other session, then check that its next protected request and refresh fail. Test current sign-out and sign-out-everywhere separately.
5. Open Account deletion, submit an incorrect password and then a valid one. Reload to see the pending status. Confirm the account still works, then cancel the request and reload.
6. Repeat the screens at phone and desktop widths, using keyboard navigation and a screen reader. Check photo picker cancellation and offline failure messages.
