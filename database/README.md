# goAlong database

The root `docker-compose.yml` defines the isolated development PostGIS service and its persistent `goalong_postgres_data` volume. This folder owns `.env.example` and the ignored local `.env`; root Compose commands must pass `--env-file database/.env`. `init/001-enable-extensions.sql` enables PostGIS on first initialization of a new volume only. It is not an application migration and does not run against existing databases on restart.

`migrations/` is the authoritative TypeORM migration source. The first migration establishes five logical schemas, PostGIS on a fresh database, a shared `updated_at` trigger function, and default table privileges for the restricted runtime role. P2-T0's second migration creates `auth.users`, `auth.sessions`, `auth.verification_tokens`, and `core.user_profiles` with UUID keys, UTC timestamps, foreign keys, uniqueness, checks, and indexes. Neither migration automatically rolls back by dropping data. TypeORM `synchronize` and automatic migration execution remain disabled. Never point the runner at the unrelated `carpool_db` or its volume. See [local development](../docs/LOCAL_DEVELOPMENT.md) for target-aware migration, connection, backup, and restore commands.

Migration 6 (`1797379204000-Vehicles.js`) adds owned vehicles, private vehicle photos and the ride commitment guards. See [vehicle setup and contracts](../docs/VEHICLES.md).

Migration 7 (`1797379205000-AccountSettings.js`) adds session transport metadata, an active-session index and account deletion request records. See [account settings and retention handoff](../docs/ACCOUNT_SETTINGS.md).
