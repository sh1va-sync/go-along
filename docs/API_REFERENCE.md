# REST contract draft (P0-T2)

The live contracts cover health, registration, sessions, recovery, profiles, vehicles and account settings. Other entries are roadmap contracts. Prefix API paths with `/api/v1`. Request DTOs must be allowlisted and validated with `class-validator`/transformation; response DTOs exclude secrets and private fields. Store timestamps in UTC and money in integer minor units. Use bounded pagination and stable structured error codes. Document final schemas in Swagger during implementation.

| Boundary | Planned endpoints | Caller and contract |
| --- | --- | --- |
| Auth | `POST /auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/verify-email` | Public credential commands except logout; refresh rotates a server-stored hash and revokes reuse; no fake verification success |
| Profile | `GET/PATCH /users/me`, `GET /users/:id/profile`, `GET /users/:id/reviews` | Self returns private fields only to owner; public profile omits contact and security data |
| Vehicles | `POST/GET /vehicles`, `GET/PATCH/DELETE /vehicles/:id`, `PUT /vehicles/:id/default`, `GET/PUT/DELETE /vehicles/:id/photo` | Authenticated owner. [Vehicle contracts and ride integration](VEHICLES.md) |
| Account settings | `GET /auth/sessions`, `DELETE /auth/sessions/:id`, `GET/POST/DELETE /users/me/deletion-request` | Authenticated owner; password confirmation for deletion requests. [Account settings contracts](ACCOUNT_SETTINGS.md) |
| Discovery | `GET /rides`, `/rides/search`, `/rides/nearby`, `/rides/:id` | Public limited projections, bounded filters/results; search takes pickup/drop-off points, departure window, seats; no participant/live data |
| Ride commands | `POST /rides`, `PATCH /rides/:id`, `POST /rides/:id/publish`, `/start`, `/complete`, `/cancel` | Authenticated driver owner; validate route/stops, vehicle, lifecycle and edit restrictions server-side |
| Booking | `POST /rides/:id/bookings`, `GET /rides/:id/bookings`, `GET /bookings/me`, `/bookings/:id`, `POST /bookings/:id/accept`, `/reject`, `/cancel`, `/pickup`, `/dropoff` | Passenger request includes ordered pickup/drop-off, positive seat quantity and idempotency key; driver-only decisions; transaction-safe seats; own/driver scoped reads |
| Private ride | `GET /rides/:id/location`, `/rides/:id/messages`, `GET /conversations` | Current driver or confirmed passenger only; paginate messages; return stale timestamp for latest location |
| Notifications | `GET /notifications`, `PATCH /notifications/:id/read`, `POST /notifications/read-all` | Recipient only; persisted inbox and idempotent read state |
| Trust | `POST /reviews`, `POST /reports` | Authenticated, eligible completed booking for review; validated report target and abuse limits |
| Health | `GET /health`, `/health/ready` | Liveness vs dependency readiness; avoid exposing secrets |

## Cross-cutting envelopes and authorization

P1-T1 implements `GET /api/v1/health` (liveness) and `GET /api/v1/health/ready` (PostgreSQL/PostGIS readiness). P2-T0 implements `POST /api/v1/auth/register`. It exposes Swagger JSON at `/api/docs-json` only when configured. P2-T1 adds login, refresh, logout, and logout-all. See [login and sessions](AUTH_SESSIONS.md) for request and response contracts. P2-T2 implements email verification, resend, and password recovery. See [recovery endpoints](AUTH_RECOVERY.md). P2-T3 adds private and public profile APIs, preferences, emergency contacts, and photo routes. See [profile endpoints](PROFILE_API.md). Ride endpoints remain planned.

`POST /api/v1/auth/register` requires `{ "email": string, "password": string, "fullName": string }`. Email is trimmed, lowercased, ASCII-only, and unique; password is 12–128 characters and stored only as an Argon2id hash; full name is trimmed and space-normalized. HTTP 201 returns `{ "id": uuid, "email": normalizedEmail, "fullName": string, "emailVerified": false, "createdAt": ISO8601 }`. It does not issue tokens or mark the address verified. Duplicate email returns 409 `CONFLICT`; invalid or extra properties return 400 `BAD_REQUEST`; repeated attempts can return 429 `RATE_LIMITED`. No password hash, token, phone, session, or internal row is returned.

- Success responses use explicit DTOs. Collection responses include items and bounded pagination metadata or a cursor; choose one consistent form before endpoint implementation.
- Errors use a stable machine code, safe message, and optional field errors. Do not reveal private resource existence to unauthorized callers. Validate UUIDs, coordinates, times, seat counts, pagination, and state transitions at the boundary.
- Access tokens are short-lived JWTs. Native refresh credentials are stored in SecureStore; web refresh uses HttpOnly cookies with CSRF/SameSite/CORS controls. Session revocation and reuse detection are persistent.
- Public search returns only published, visible rides. Driver access follows ownership. Passenger booking and private ride access follows current booking status; cancelled/rejected users lose chat and location access. Administrative access is separately guarded and audited.
- Booking, ride lifecycle and chat writes commit to PostgreSQL before socket or push delivery. A client refetches after reconnect; it never treats a socket event as authoritative state.

## Contract details to settle in owning tasks

The exact pagination envelope, error code list, idempotency key placement/retention, route submission DTO and provider geometry source, driver edit restrictions, booking expiry, and multi-seat cancellation behavior require focused implementation decisions and tests. Do not infer these drafts are working API behavior.
