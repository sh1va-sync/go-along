# Database design draft (P0-T2)

This ER model is partly implemented. P1-T2's first migration under `database/migrations` establishes `auth`, `core`, `mobility`, `communication`, and `safety` schemas; PostGIS; and `core.touch_updated_at()`. P2-T0's second migration implements users, sessions, verification tokens, and user profiles; later feature tables and relationships remain proposed. TypeORM synchronization and automatic migration runs are disabled. The separate `carpool_db` is not a migration target.

## Foundation conventions

- PostgreSQL 17 `gen_random_uuid()` supplies UUID v4 keys; each future table migration must declare its `uuid PRIMARY KEY DEFAULT gen_random_uuid()` explicitly.
- Persist `created_at` and `updated_at` as `timestamptz NOT NULL DEFAULT now()` in UTC. Attach the `core.touch_updated_at()` trigger to mutable tables; immutable audit rows have only `created_at`.
- Table migrations own their foreign keys, deletion behavior, CHECK and unique constraints, and indexes. This foundation does not create placeholder product tables.
- The owner role executes migrations. The runtime role receives schema usage and default DML privileges for future owner-created tables but no schema creation or migration authority. A feature migration should verify its runtime grants.
- The baseline migration is forward-only by default: its `down` raises rather than dropping possibly populated schemas. Review a data-preserving rollback plan for a later release.

```mermaid
erDiagram
  USERS ||--|| USER_PROFILES : has
  USERS ||--o{ SESSIONS : owns
  USERS ||--o| ACCOUNT_DELETION_REQUESTS : requests
  USER_PROFILES ||--o{ VEHICLES : owns
  VEHICLES ||--o| VEHICLE_PHOTOS : has
  VEHICLES ||--o{ VEHICLE_RIDE_COMMITMENTS : protects
  USERS ||--o{ RIDES : drives
  VEHICLES ||--o{ RIDES : used_for
  RIDES ||--o{ RIDE_STOPS : orders
  RIDES ||--|| RIDE_ROUTES : follows
  RIDES ||--o{ BOOKINGS : receives
  USERS ||--o{ BOOKINGS : requests
  BOOKINGS ||--o{ BOOKING_STATUS_HISTORY : records
  RIDES ||--|| CONVERSATIONS : has
  CONVERSATIONS ||--o{ CONVERSATION_MEMBERS : includes
  USERS ||--o{ CONVERSATION_MEMBERS : participates
  CONVERSATIONS ||--o{ MESSAGES : contains
  USERS ||--o{ MESSAGES : sends
  RIDES ||--o| RIDE_LIVE_LOCATIONS : has_latest
  RIDES ||--o{ RIDE_LOCATION_HISTORY : samples
  USERS ||--o{ NOTIFICATIONS : receives
  BOOKINGS ||--o{ REVIEWS : enables
```

## Core relations and invariants

| Relation | Key fields and relationships | Required constraints / indexes |
| --- | --- | --- |
| `auth.users` (implemented) | UUID, unique canonical ASCII email, Argon2id password hash, nullable email verification/disable times | Unique email and canonical/length checks; hash never projected to API |
| `auth.sessions` (implemented) | UUID, user FK, refresh hash/family, expiry, revoked time, coarse client type | Unique hash; user/expiry and family indexes; active owner index; atomic rotation and reuse detection via auth.consumed_refresh_tokens |
| `auth.account_deletion_requests` (implemented) | User PK/FK, request and optional cancellation timestamps | One owner request record, pending index, cancellation ordering; P7-T8 owns fulfillment and retention |
| `auth.verification_tokens` (implemented) | UUID, user FK, purpose, token hash, expiry, used time | Unique hash and purpose/expiry checks; one active code per user and purpose, single-use consumption, resend limits |
| `core.user_profiles` (implemented) | User PK/FK, required full name, nullable photo/phone/bio/city/language | Cascade on user deletion; registration creates the owner profile, and P2-T3 adds explicit public and private projections |
| `core.user_preferences` (implemented) | Profile PK/FK, public visibility and notification preferences | One row per profile and defaults for existing users |
| `core.emergency_contacts` (implemented) | UUID, profile FK, name, phone and relationship | Owner-scoped access, indexed owner lookup, and serialized creation at the contact limit |
| `core.profile_photos` (implemented) | Profile PK/FK and normalized JPEG | One bounded image per owner, replaced atomically and served according to profile visibility |
| `core.vehicles` (implemented) | UUID, owner FK, capacity, verification, default and soft deletion | 1–8 passenger seats, unique active registration and at most one active default per owner, active owner/listing index |
| `core.vehicle_photos` (implemented) | Vehicle PK/FK, normalized JPEG | Single owner-only image up to 512 KiB |
| `mobility.vehicle_ride_commitments` (implemented) | Ride UUID, composite vehicle/driver FK, offered seats | Vehicle index, capacity and deletion guards. The P3 ride table supplies the ride FK and owns commitment lifecycle. |
| `mobility.rides` | UUID, driver/vehicle FKs, status, departure UTC, total and available seats, contribution in minor units | `0 <= available <= total`; positive total; indexed status/departure; driver ownership |
| `mobility.ride_stops` | Ride FK, sequence, `geography(Point,4326)`, address/place metadata | Unique `(ride_id, sequence)`; ordered route positions; GiST on point where queried |
| `mobility.ride_routes` | Ride FK, directed `geometry(LineString,4326)`, independent source and dataset version | Valid SRID and geometry; GiST route index; independently licensed geometry and anchors only (D-022) |
| `mobility.bookings` | UUID, ride/passenger FKs, pickup/drop-off points and progress, seats, status, idempotency key | Positive seats; pickup before drop-off; duplicate-active-request policy; indexes ride/status and passenger/status |
| `mobility.booking_status_history` | Booking FK, actor, old/new status, timestamp | Append-only audit of transitions |
| `communication.conversations` | UUID, unique ride FK | One conversation per ride |
| `communication.conversation_members` | Conversation/user FKs, active interval | Unique active membership; authorization derived from current driver/booking state |
| `communication.messages` | Conversation/sender FKs, client message ID, body, created UTC | Unique retry key per sender/conversation; ordered pagination index |
| `communication.notifications` | Recipient FK, type, resource reference, read time | Recipient/time index; durable delivery state |
| `mobility.ride_live_locations` | Ride PK/FK, latest point, timestamp, accuracy | Current ride only; bounded update rate and access |
| `mobility.ride_location_history` | Ride FK, sampled point and timestamp | Time index and explicit retention/deletion policy |
| `safety.reviews` | Booking FK, reviewer/reviewee FKs, score, timestamp | Completed-trip eligibility and duplicate-review prevention |

Phase 7 extensions from the spec include saved locations, emergency contacts, communities, recurring schedules, push tokens, message reads, reports, blocked users, trip-share tokens, and audit logs. Add them through versioned migrations when their feature slices are built. Recurring schedules generate separate rides; each ride has its own seat inventory.

## Transaction and spatial boundaries

- Booking acceptance locks the ride/inventory row, rereads booking and capacity, changes both in one transaction, and commits before notifications. Pending requests do not reduce seats. Eligible cancellation restores seats exactly once. Consistent lock order and idempotency keys protect retries and races.
- Geography points use longitude then latitude. Route lines use SRID 4326. Metric comparisons cast/project appropriately. Candidate discovery uses indexed `ST_DWithin`; ordered pickup/drop-off positions reject reverse direction. Loops require ordered segments/stops rather than a single ambiguous fraction. Road detour validation is separate from geometric proximity.
- Test migrations from clean and upgrade-shaped isolated databases. Use actual PostGIS and concurrent PostgreSQL transactions for spatial and booking checks. Never reset an existing database or volume for tests.
