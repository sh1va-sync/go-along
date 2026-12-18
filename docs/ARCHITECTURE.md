# Architecture baseline (P0-T2)

Status: P1 foundation and P2 authentication, profiles and vehicles passed their local phase gates. P3-T0 provider configuration and adapters are implemented, with live credentials and platform checks pending. `PRODUCT_SPEC.md` and root `AGENTS.md` remain authoritative. The existing `carpooling_app` database is separate and must be preserved.

## System and ownership

```mermaid
flowchart LR
  A[Expo React Native app: Android, iOS, web] -->|REST /api/v1| B[NestJS modular monolith]
  A <-->|authenticated Socket.IO| B
  B -->|TypeORM and parameterized spatial SQL| C[(goAlong PostgreSQL / PostGIS)]
  B -->|server credentials| G[Google Places / Routes / Geocoding previews]
  A -->|restricted platform keys| M[Google Maps platform adapters]
  B -->|delivery adapters| N[Email and Expo push providers]
```

The database owns sessions, rides, bookings, conversation history, notifications, and sampled ride locations. REST serves authoritative snapshots and commands. Sockets deliver changes after commit; clients refetch after reconnect. Maps and notification services do not determine booking state. No Redis or distributed service is in the initial design.

## Planned module boundaries

| Module | Owns | Depends on / boundary |
| --- | --- | --- |
| Auth | Credentials, email verification/reset, sessions and token rotation | `auth.users`, `auth.sessions`, verification tokens; email delivery adapter |
| Users and profiles | Public profile projection, self profile, privacy settings | Auth identity; never returns private contact fields in public DTOs |
| Vehicles | Driver-owned vehicles and verification status | Users; ride publishing requires an eligible vehicle |
| Locations and maps | Place selection, geocoding and route provider adapters | Restricted Google credentials and transient previews. Independent persistent geometry source required before ride publishing. |
| Rides | Draft/publish/edit/start/complete/cancel lifecycle, stops, route selection | Vehicles, locations, bookings; a full ride stays `PUBLISHED` until lifecycle changes |
| Discovery | Public ride list and PostGIS route matching | Rides and spatial data; bounded queries; road accessibility is a separate check |
| Bookings | Requests, approval, cancellation, seat inventory, pickup/drop-off | Rides; row locks and constraints; state commits before events |
| Chat | Ride conversation, membership, messages and reads | Confirmed bookings or driver ownership; persistence precedes delivery |
| Tracking | Driver location ingestion, current and sampled history | Active ride and participant authorization; bounded rate and retention |
| Notifications | Persistent inbox, push delivery, reminders and expiry jobs | Domain events after commit; retries do not recreate domain changes |
| Reviews and safety | Completed-trip reviews, reports, blocks, trip sharing, moderation | Booking eligibility and private resource authorization |
| Health and admin | Liveness/readiness and restricted moderation operations | Database checks and auditable authorization |

Controllers and gateways validate DTOs and permissions; services own rules; repositories/queries own persistence. Cross-module commands use explicit services, not direct client writes. TypeScript stays strict. TypeORM migrations under `database/migrations` are authoritative; synchronization stays disabled for persistent databases.

## Core flows and access

One account may be driver and passenger. Public discovery can expose a limited ride summary without a vehicle; booking requires authentication. Publishing requires a completed driver profile and eligible vehicle. The driver drafts a ride, selects a provider-compliant route, then publishes it. A passenger chooses ordered pickup/drop-off points and seat quantity, submits a request, and sees `PENDING`. The driver may accept or reject. Acceptance locks inventory in a PostgreSQL transaction; confirmed seats cover the whole ride and pending requests do not reserve seats. The transaction commits before socket/push delivery. A confirmed passenger gains ride chat and active tracking access; cancellation or rejection removes it. Starting a ride permits authorized driver tracking, and completing it ends sharing and enables eligible reviews.

Public ride DTOs exclude passenger identities, private contact details, precise live location, and chat. Self, driver, confirmed-passenger, and admin views are separate response projections. Resource authorization is checked on every REST request and sensitive socket event; room membership alone is insufficient. Expired/revoked sessions and former participants lose access. UTC is stored; clients display local time.

## Platform strategy

- Shared Expo Router app, NativeWind, a compatible cross-platform component library, TanStack Query for server state, and Zustand only for local UI state. React Hook Form and Zod validate forms; server DTO validation remains authoritative.
- Five destinations: Explore, My Rides, Publish, Messages, Profile. Desktop uses adapted navigation and bounded content widths; maps always have a text alternative. Loading, empty, error, offline, permission-denied, pending, and stale states are explicit.
- `MapView.native.tsx` and `MapView.web.tsx` implement one typed interface. Native Google Maps and background location require development-build/device verification. Web uses the Maps JavaScript API and foreground location fallback; mobile push and web notification paths are distinct.
- Native refresh credentials use SecureStore. Web refresh uses a secure HttpOnly cookie with SameSite, CSRF, and restricted CORS controls; access tokens are short lived. Logout clears client cache and socket access.
- Development adapters, if introduced, must be labelled and cannot claim live provider success. Android, iOS, and web require separate smoke checks.

## Provider and environment dependencies

| Dependency | Needed for | Current gate |
| --- | --- | --- |
| Isolated goAlong PostgreSQL/PostGIS | Migrations, spatial and booking integration tests | The foundation migration was applied to the goAlong development database in P1-T2 and verified again in a fresh CI PostGIS database in P1-T5. Feature tables and their spatial/booking tests remain future work. Preserve the unrelated `carpool_postgres` container and volume. |
| Google Maps Android/iOS/web and server credentials | Map display, Places, Routes, geocoding | Billing, enabled APIs, distinct restricted keys, quotas and attribution must be configured and verified; no live integration claimed |
| Compliant route geometry source/storage | Persistent directed route matching | D-022 selects independent OSRM/OSM routing as the P3-T3 candidate. See [provider and storage setup](GOOGLE_MAPS_SETUP.md). |
| Email delivery provider | Verification and password reset | Select/configure genuine provider; never mark a delivery as successful through a mock |
| Media storage | Profile and vehicle images | Select provider, access control, validation, retention and costs before implementation |
| Expo push credentials and devices | Native notification delivery | Configure and test per platform; browser push is a separate optional path |
| Android/iOS devices or emulators | Native maps, SecureStore, background tracking, push | Device behavior remains unverified until exercised |

No external service is provisioned by this document. Contributions are displayed in integer minor currency units; settlement stays outside the app. Emergency assistance must describe only actual capabilities.

## Sequencing and acceptance

P1-T0 establishes isolated database infrastructure, then backend, migrations, frontend, design/navigation, and CI quality gates. P2 adds auth and profiles. P3 adds maps, ride publishing and PostGIS discovery. P4 adds transaction-safe booking. P5 adds sockets/chat/notifications. P6 adds tracking. P7 adds community and trust; P8 validates production readiness. Each slice must reach real frontend, backend, database and platform boundaries before being marked complete. Isolated PostGIS tests must cover route direction and concurrent final-seat acceptance. Auth, private resource, socket and tracking tests must include denied cases.

## Unresolved before implementation

1. Implement and verify the independently licensed route source and attribution described in D-022 before persistent publishing.
2. Choose email, media, and native push providers and obtain restricted credentials without storing secrets in source.
3. Confirm driver verification criteria, booking expiry duration, ride edit restrictions, location history retention, and emergency trip-sharing policy before implementing those flows.
4. Resolve exact API error codes, pagination shape, idempotency retention, and detailed status transitions in the owning implementation tasks; drafts below provide the baseline. The P1 runtime role and isolated database are already in place; do not reuse the other project's database or volume.
