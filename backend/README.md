# goAlong backend foundation

P1-T1 implements a NestJS modular monolith foundation; P1-T2 adds the migration runner. Only health and readiness endpoints exist. Authentication, rides, and other product modules are later tasks.

## Local setup

Node.js 24.11+ and the separate goAlong PostGIS database are required. On this machine Node 26.13.0 and PostgreSQL 17.5/PostGIS 3.5.2 were used.

1. Start the database from the repository root using the commands in [local development](../docs/LOCAL_DEVELOPMENT.md).
2. From `backend/`, run `npm ci`.
3. Copy `.env.example` to `.env`. Set `DB_PASSWORD` to a new 64-character random hexadecimal value. The local `.env` is ignored by Git. Use `DB_HOST=127.0.0.1` and `DB_PORT=5433` when running Nest on the host; a future backend container would use `db:5432` on the Compose network.
4. Run `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/setup-dev-role.ps1` from `backend/`. It creates `goalong_runtime` only if absent and never rotates an existing password. If the role exists, verify that `.env` matches it through readiness; do not reset the database to recover a mismatch.
5. Check the migration target and run the explicit migration command in [local development](../docs/LOCAL_DEVELOPMENT.md).
6. Run `npm run build`, then `npm start` from `backend/`.

The development server binds to `127.0.0.1:3000` by default. Set a different `HOST`/`PORT` in `backend/.env` for a deliberate deployment. Browser origins are explicitly listed in `CORS_ORIGINS`; wildcard origins are rejected. Swagger is enabled only when `SWAGGER_ENABLED=true`. Avoid enabling it on a public deployment without a reviewed access policy.

## Checks and paths

```text
GET http://127.0.0.1:3000/api/v1/health
GET http://127.0.0.1:3000/api/v1/health/ready
GET http://127.0.0.1:3000/api/docs-json
```

`/health` reports process liveness. `/health/ready` checks the real database connection and PostGIS extension and returns 503 if either is unavailable. The JSON Swagger document is available only when enabled. Errors use a stable JSON envelope; logs are JSON with key-based redaction. Request bodies, credentials, and query strings are not logged by the global exception filter. A global in-memory throttle limits HTTP routes in this single-instance scaffold.

Run `npm run lint`, `npm run typecheck`, `npm run build`, and `npm test` from `backend/`. The health integration test connects read-only to the configured goAlong database and simulates a failed query only for the 503 path. It creates no tables or test users. Future spatial and booking tests need their own isolated PostGIS database.

P1-T5 runs real Nest HTTP checks with Supertest under Node's test runner and a database-free configuration check under Jest. NestJS 12 ships ES modules that Jest's CommonJS runtime cannot load from this compiled backend; the HTTP integration checks stay on Node's native module loader. See [testing](../docs/TESTING.md) for isolated database requirements and CI commands.

## Data boundary

The runtime role is non-superuser and cannot create databases or roles. The P1-T2 migration grants schema usage and default table DML privileges for future owner-created tables. It does not grant schema creation. `src/database/data-source.ts` points to authoritative `database/migrations`, with `synchronize` and automatic migration runs disabled. Do not point this backend at the unrelated `carpool_db`.
