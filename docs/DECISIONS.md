# Decisions

## D-001 — P0-T0 records evidence without provisioning

Date: 2026-12-15. Status: superseded by D-002 after Docker inspection.

The project has specifications and skills but no application files or local Git repository. Docker/database state is not yet observable with the available Windows CLI. Record this as an inspection blocker and preserve existing files, containers, and data. No database, container, dependency, or application scaffold is created under P0-T0. This follows the user's explicit task boundary and `PRODUCT_SPEC.md` §§25 and 30. Revisit environment setup only after the existing Docker/database state is known.

## D-002 — Preserve the other project's database

Date: 2026-12-15. Status: accepted for planning; implementation deferred to P1-T0.

Read-only inspection found a healthy PostGIS 17 container owned by the separate `carpooling_app/database` Compose project. It contains `carpool_db` and a persistent volume; no goAlong database exists. Preserve this container, its database, and volume. Plan an isolated goAlong PostGIS environment with its own persistent volume and a non-conflicting host port when infrastructure work is authorized. This avoids coupling goAlong development and migrations to another project's data. No service was provisioned or modified in P0-T1.

## D-003 — Database state and post-commit delivery

Date: 2026-12-15. Status: accepted as the P0-T2 baseline.

PostgreSQL is authoritative for sessions, rides, bookings, chat, notifications, and sampled tracking history. REST commands persist state and return explicit DTOs; Socket.IO broadcasts committed changes and clients refetch after reconnect. This keeps retries and disconnections from creating divergent client state. The initial single-instance design needs no Redis. Exact delivery retry mechanics remain for implementation.

## D-004 — Public discovery and private ride access

Date: 2026-12-15. Status: accepted as the P0-T2 baseline.

Permit limited public ride discovery so a person can evaluate journeys before booking. Require authentication for booking and a completed driver profile plus eligible vehicle for publishing. Return separate public, self, driver, and participant projections. Only the driver and currently confirmed passengers may access chat and active location. This follows the product's browse and one-account journeys while preventing public discovery from leaking participant data.

## D-005 — Shared app with platform-specific adapters

Date: 2026-12-15. Status: accepted as the P0-T2 baseline.

Use one Expo Router React Native app for Android, iOS, and web, with separate native/web maps, credential storage, location, and notification adapters. Native and web differences stay behind typed interfaces. This preserves shared journeys while accounting for native Google Maps/background location and browser restrictions. Device/provider behavior remains unverified until tested.

## D-006 — Route persistence remains gated

Date: 2026-12-15. Status: open decision before route implementation.

PostGIS matching needs a durable directed route geometry, but `PRODUCT_SPEC.md` requires compliance with Google data storage and attribution terms. Verify current provider terms and select a compliant route source, storage duration, and attribution strategy before writing route migrations or claiming live Maps integration. No provider capability or permission is assumed by the ER draft.

## D-007 — Isolated loopback development PostGIS

Date: 2026-12-15. Status: implemented for P1-T0 development setup.

Use a separate `goalong` Compose project with `postgis/postgis:17-3.5`, named volume `goalong_postgres_data`, and host binding `127.0.0.1:5433`. Enable PostGIS through an idempotent first-initialization SQL file; keep application schema changes in explicit TypeORM migrations. Generate a unique local password in an ignored environment file, with no value in source, logs, or documentation. This avoids port and data conflicts with the existing `carpooling_app` container on port 5432. The initial database owner is for setup only; a restricted backend runtime role is required in subsequent backend/migration work. Production secret management and network policy remain separate tasks.

## D-008 — Database-owned environment files

Date: 2026-12-15. Status: implemented as a targeted P1-T0 organization correction.

Keep the root Compose file required by `PRODUCT_SPEC.md`, but place its database-only template and local secret at `database/.env.example` and `database/.env`. Every root Compose command passes `--env-file database/.env` explicitly because Compose does not automatically read that subfolder. Future backend and frontend settings may live under their own folders. This deliberately differs from the spec's illustrative root `.env.example` path in favor of the user's requested ownership; it does not change the running database, credentials, or volume.

## D-009 — Backend foundation and runtime database identity

Date: 2026-12-15. Status: implemented for P1-T1.

Use NestJS 12.7, TypeScript 6.0, and TypeORM 1.1 in one strict TypeScript backend package. Registry peer metadata was checked before installing; the lockfile pins resolved versions. Keep application schema migration execution disabled until P1-T2 supplies the authoritative migrations. The backend reads `backend/.env`, validates required variables without echoing values, binds to loopback by default, restricts browser origins, enables Helmet and a global in-memory throttle, emits structured redacted logs, and exposes versioned liveness/readiness plus development Swagger. Readiness checks the real PostGIS database.

The backend uses a separate `goalong_runtime` login with no superuser, createdb, or createrole privilege. Its local credential is generated into ignored `backend/.env`; the database owner stays in ignored `database/.env`. No application table privileges are granted yet. This separates runtime access from schema ownership, while P1-T2 defines migrations and precise grants. The built-in throttler storage is suitable only for the initial single-instance app; revisit it if deployment becomes multi-instance. No authentication or product endpoint is claimed by this foundation.

## D-010 — Migration foundation without premature feature tables

Date: 2026-12-15. Status: implemented for P1-T2.

The first authoritative TypeORM migration establishes the spec's five logical schemas, PostGIS for fresh isolated targets, and a reusable timestamp trigger. PostgreSQL 17's built-in `gen_random_uuid()` is the UUID source. Each later feature migration must declare its own UUID primary keys, timestamp columns, constraints, indexes, and foreign keys when its domain behavior is settled; the foundation deliberately creates no placeholder user, ride, or booking tables. The migration grants schema usage and owner-default table DML privileges to `goalong_runtime` when it exists, without schema creation. An explicit runner requires an identified goAlong database and never runs at application startup. Automatic rollback is disabled because dropping a foundation schema could destroy future data.

## D-011 — Shared Expo scaffold and platform credential boundary

Date: 2026-12-15. Status: implemented for P1-T3.

Use the official Expo Router SDK 57 tabs template as the starting point, then remove its demo tabs and keep a single readiness route until P1-T4 implements the specified five-destination navigation. SDK 57 is the latest Expo line explicitly supported by stable NativeWind 4.2.7 documentation at this task; Expo SDK 58 is newer, but that NativeWind pairing was not confirmed. Use React Native Paper 5 as the compatible cross-platform UI library, with NativeWind for shared utility styling. TanStack Query owns server state; Zustand is limited to local UI state; React Hook Form with Zod is prepared for feature forms. `EXPO_PUBLIC_API_BASE_URL` is public configuration only. Native refresh credentials use SecureStore; web refresh credentials will be server-managed HttpOnly cookies, and unsupported web write/clear methods fail explicitly. `expo-dev-client` and an EAS development profile configure native builds without provisioning a service or signing identity. Native platform behavior remains unverified until a device/toolchain is available. Expo template icon assets are placeholders.

## D-012 — Align Expo Go with the iPhone App Store build

Date: 2026-12-15. Status: implemented as a P1-T3 correction; supersedes D-011's SDK 57 selection.

The physical iPhone uses the current App Store Expo Go, which supports SDK 58. SDK 57 and the default development-client QR could not serve that user path. Upgrade the same app to Expo SDK 58, align all Expo-managed native dependencies, and make `npm start` explicitly target Expo Go while retaining a separate development-client command for future native modules. Expo Doctor, web export, and iOS JavaScript export passed; the Expo Go QR mode was observed. The user confirmed that the goAlong screen opened on a physical iPhone after entering a temporary tunnel URL directly in Expo Go. Camera recognition of the terminal QR, backend access from the phone, and native storage remain separate checks. No Apple membership, TestFlight build, account, or paid service was provisioned.

## D-013 — Five destinations with honest feature states

Date: 2026-12-15. Status: implemented for P1-T4.

Use five stable Expo Router paths for Explore, My Rides, Publish, Messages, and Profile. A shared layout places navigation at the bottom on phone and in a sidebar at desktop widths. Keep Publish prominent. Explore retains the real backend readiness check; other destination content explicitly describes pending features until their authenticated APIs and data models exist. This avoids showing fabricated rides, accounts, or conversations while allowing navigation and design system work to proceed independently. The palette follows spec section 21 with darker muted, border, error, and warning tones for readability; tokens and component conventions are recorded in `docs/DESIGN_SYSTEM.md`.

P1-T4 correction: render Explore at `/` inside the shared layout. A client-only redirect emitted a blank root HTML shell on web. Keep `/explore` as an alternate route. Use static navigation link layout styles so the link wrapper retains the intended five equal-width mobile targets; show Publish as one compact central action.

Web correction: remove the HTML scroll reset that locked `body` scrolling, and put web navigation in a visible top header. Wide web uses horizontal navigation, while native phone retains its bottom bar. This keeps the platform-specific layout simple without changing the five destinations.

## D-014 — Isolated quality gates

Date: 2026-12-16. Status: implemented and verified for P1-T5 in GitHub Actions run 49795353205.

Keep the existing Node and Supertest coverage, add Jest 30 for a database-free backend configuration check and frontend React Native component tests, and run both test styles in CI. NestJS 12's ES modules fail when the compiled CommonJS backend is loaded through Jest's CommonJS runtime, while the Node test runner successfully exercises the real Nest HTTP boundary. The workflow creates a fresh PostGIS 17 container with a generated password on a loopback-only port. A guarded setup script creates a named `goalong_test_*` database and restricted runtime role, refuses existing targets and output files, and writes credentials only to ignored local files. Run explicit migrations before database tests. The readiness probe uses TCP so it waits for PostGIS's final server instead of its temporary initialization socket. This prevents CI from depending on or modifying the persistent development database. Node 26 is used across both jobs to satisfy the repository's package engines and Expo SDK 58.

## D-015 — Minimal identity and registration boundary

Date: 2026-12-16. Status: implemented for P2-T0; hosted CI for this uncommitted change has not run.

Create `auth.users`, `auth.sessions`, `auth.verification_tokens`, and `core.user_profiles` in a forward-only TypeORM migration. Normalize registration emails by trimming and lowercasing visible ASCII; enforce canonical form and uniqueness in PostgreSQL so concurrent requests cannot create duplicate accounts. Require a full name and 12–128 character password, hash with Argon2id, and insert user plus profile in one transaction. Return only ID, normalized email, name, creation time, and `emailVerified: false`. No session, login, verification token, or provider delivery occurs at registration; those operations belong to P2-T1/P2-T2. Token tables store hashes and expiry metadata for those tasks but their lifecycle is not claimed implemented. User deletion cascades to dependent identity/profile rows; account deletion policy will be reviewed before exposing a deletion command. Password hashes never appear in response DTOs or request logs. A route-specific throttle limits registration to 10 attempts per minute per client under the current single-instance throttler; revisit distributed abuse controls before multi-instance deployment.

## D-016 — Session rotation and platform transport

Use a five-minute HS256 access JWT and a 30-day absolute session lifetime. Each refresh locks its session row and stores the consumed SHA-256 hash before replacing the active hash. A confirmed replay commits revocation before returning 401. An unknown token does not revoke a session. Keep consumed hashes with their parent session for its lifetime. Future expired session cleanup can delete both together. Passport verifies JWTs and checks live session and account state for immediate revocation.

Native uses SecureStore for the refresh credential. Web uses an HttpOnly Secure SameSite=Strict cookie plus an exact allowed Origin and a custom header on session requests. The web client requires Web Locks to serialize rotation across same-origin tabs. Same-site HTTPS deployment is the supported web arrangement. See [session setup and contracts](AUTH_SESSIONS.md).

## D-017 — Verification and recovery delivery

Issue random 256-bit codes, persist SHA-256 hashes, and enforce one active code per purpose and account. Lock the account when issuing or consuming a code. Keep code consumption, password replacement, and session revocation in one transaction. Verification codes expire after 24 hours and reset codes after 30 minutes. Rate limits apply per address and purpose and per requester.

Queue mail asynchronously behind a dedicated Resend adapter. Unknown and ineligible addresses get the same acceptance response without waiting for lookup or delivery. The bounded in-process queue trades durability across restart for a small operational footprint and keeps raw codes out of the database. Delivery failure is recorded without provider payloads or sensitive data. Users can resend after cooldown. See [setup and manual checks](AUTH_RECOVERY.md).

## D-018 — Profile visibility and photo storage

Use separate owner and public profile projections. Default the profile to visible with a first-name fallback unless the owner chooses a display name. Hide both the public profile and JPEG when the owner disables public visibility. Keep phone, email, home city, language, preferences and emergency contacts in owner responses. Completion checks full name, phone, home city and language independently of email verification.

Use a storage interface backed by one PostgreSQL JPEG row per profile. The 512 KiB storage bound and a single upsert keep replacement atomic without a filesystem or cloud service. Validate upload size, signature, format and pixel count, and decode and re-encode to remove metadata. Public and private reads use no-store and enforce current visibility at each request.

## D-019 — Onboarding routes and session ownership

Welcome and Explore are public. Profile requires a session and provides account completion and sign-out during onboarding. My Rides, Publish and Messages additionally require email verification and profile completion from the owner API. Registration sends the user to email verification. Recovery codes are entered in forms and stay out of URLs.

Access tokens stay in memory. The existing native SecureStore and web cookie transports own refresh credentials. Use a shared session provider for restore, refresh and authenticated requests. Clear private query state at account changes. Use credential-free browser messages to clear other tabs after login, logout or reset, and retain the existing Web Locks coordination for rotation. See [onboarding setup and checks](AUTH_ONBOARDING.md).

## D-020 — Vehicle ownership and ride commitments

Manage vehicles from the private Profile area during onboarding. Keep plate numbers and photos owner-only. Store one normalized JPEG in PostgreSQL and reuse the profile-photo validator. Restrict capacity to 1–8 passenger seats, excluding the driver. Normalize plate formatting and prevent duplicates within the owner's active list. Serialize default changes on the owner profile row. Select the first vehicle by default and promote the oldest remaining one when its default is removed.

Track verification on the server with an initial unverified state. Reset it after edits to the registration number, manufacturer, model, manufacturing year or type. A later trust workflow owns status transitions. Keep removed vehicle rows for ride history and clear their photo. P2-T6 account deletion policy must account for the vehicle ownership foreign key.

Use a transactional ride commitment contract to enforce capacity, vehicle ownership and removal protection. The ride module must link, maintain and test these rows when P3 adds real ride publishing. See [vehicle management contract](VEHICLES.md).

## D-021 — Profile settings, sessions and account deletion intent

Use existing owner profile and preference contracts for settings. Return the nullable custom display name only to the owner, and use the resolved display name on public profiles. Public profile reads and photos enforce the owner's visibility preference. Defer the review projection and saved locations to their dedicated tasks, and persist optional email/push preferences for later delivery.

List active sessions by owner with a current-session indicator, timestamps and a coarse web/native login transport. Existing sessions use unknown transport. Allow an authenticated owner to revoke other sessions by ID and use the existing logout and logout-all flows to clear the current session's credentials.

Require password confirmation to persist one deletion request per account, with a pending or cancelled state and retry-safe timestamps. A pending request remains reviewable and cancellable with the account active. P7-T8 owns final retention, active ride handling, execution, anonymization, safety evidence and terminal status. See [account settings contracts and handoff](ACCOUNT_SETTINGS.md).

## D-022 — Google provider previews and independent durable routing

Separate Android, iOS, web presentation credentials from a private server key. Route all Places New, Routes and Geocoding v4 requests through the internal Nest provider. Use field masks, bounded attempts, safe errors, attribution and user-initiated calls.

Google provider results are transient previews. The shared PostGIS matching geometry must come from an independently licensed source that uses independently sourced anchors. OSRM with OpenStreetMap is the selected implementation candidate for P3-T3, subject to fulfilling its data license and verifying a compatible display arrangement. Store source and dataset version with persistent geometry in P3-T4 and reject Google preview-derived geometry. See [Google Maps setup and route storage decision](GOOGLE_MAPS_SETUP.md).
