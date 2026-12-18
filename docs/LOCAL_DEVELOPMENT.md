# Local development: database foundation

Status: P1-T0 database setup with later backend and frontend foundations; see [backend setup](../backend/README.md) and [frontend setup](../frontend/README.md). This setup creates a separate local PostGIS service and persistent volume. It does not touch the existing `carpool_postgres` service from `carpooling_app`.

## Prerequisites and secrets

Use Docker Desktop with Compose. On this machine the CLI is at `C:\Users\shiva\AppData\Local\Programs\DockerDesktop\resources\bin\docker.exe`; if `docker` is on your `PATH`, use that command instead. The image is `postgis/postgis:17-3.5`.

Copy `database/.env.example` to `database/.env`, set `GOALONG_DB_PASSWORD` to a unique random value, and keep `database/.env` private. `.gitignore` excludes it. Do not use the example's empty password. For production, use a managed secret source and restricted database networking rather than this development file. Pass `--env-file database/.env` to every root Compose command; Compose does not automatically load an environment file from that subfolder.

In PowerShell, set a session-only CLI alias if needed:

```powershell
$dockerCli = 'C:\Users\shiva\AppData\Local\Programs\DockerDesktop\resources\bin\docker.exe'
& $dockerCli compose --env-file database/.env config --quiet
& $dockerCli compose --env-file database/.env up -d --no-build --pull never db
& $dockerCli compose --env-file database/.env ps
```

The `--pull never` example uses an image already present locally. Omit it when a controlled image download is needed. Do not run `docker compose down -v` or delete the volume to recover from an error.

## Connections

| Caller | Host | Port | Database | User |
| --- | --- | --- | --- | --- |
| Application or `psql` on this Windows host | `127.0.0.1` | `${GOALONG_DB_PORT}` (default 5433) | `${GOALONG_DB_NAME}` | `${GOALONG_DB_USER}` |
| Future backend container on the same Compose network | `db` | `5432` | `${GOALONG_DB_NAME}` | `${GOALONG_DB_USER}` |

The password comes from the private `database/.env`, not source or a client bundle. Port 5432 is already used by another project's PostgreSQL container. This development binding is loopback-only. The backend uses the separate least-privilege `goalong_runtime` role configured in P1-T1; P1-T2 grants it schema usage and default table DML privileges without migration authority. See [backend setup](../backend/README.md).

Readiness and PostGIS checks, run from the project root:

```powershell
& $dockerCli compose --env-file database/.env ps
& $dockerCli compose --env-file database/.env exec -T db psql -U goalong_admin -d goalong_dev -Atqc 'SELECT current_database(), current_setting(''server_version'');'
& $dockerCli compose --env-file database/.env exec -T db psql -U goalong_admin -d goalong_dev -Atqc 'SELECT extname, extversion FROM pg_extension WHERE extname = ''postgis'';'
```

If `database/.env` uses different user/database names, substitute them in the read-only checks. Do not print the password. A healthy container and successful PostGIS query establish service readiness, not application schema readiness.

## Operations and data safety

```powershell
& $dockerCli compose --env-file database/.env logs --tail 100 db
& $dockerCli compose --env-file database/.env stop db
& $dockerCli compose --env-file database/.env start db
```

`stop` and `start` preserve the named volume. Before any migration, confirm the target is the goAlong development database. From `backend/`, run:

```powershell
npm run migrate -- --command status --env-file ../database/.env --database goalong_dev
npm run migrate -- --command up --env-file ../database/.env --database goalong_dev
```

The runner uses the owner credential from the ignored `database/.env` and only accepts its configured database name or an explicitly named `goalong_test_*` target. It does not create or drop a database and offers no automatic rollback. Make a backup before applying future data-bearing migrations. Production credential injection and migration deployment procedure remain future work.

To make a backup without PowerShell binary redirection:

```powershell
New-Item -ItemType Directory -Force backups | Out-Null
& $dockerCli compose --env-file database/.env exec -T db pg_dump -U goalong_admin -d goalong_dev -Fc -f /tmp/goalong.dump
& $dockerCli compose --env-file database/.env cp db:/tmp/goalong.dump ./backups/goalong.dump
```

To test a restore, use a new disposable database, never an existing application database. Choose an unused test name if `goalong_restore_test` already exists:

```powershell
& $dockerCli compose --env-file database/.env exec -T db createdb -U goalong_admin goalong_restore_test
& $dockerCli compose --env-file database/.env cp ./backups/goalong.dump db:/tmp/goalong-restore.dump
& $dockerCli compose --env-file database/.env exec -T db pg_restore -U goalong_admin -d goalong_restore_test /tmp/goalong-restore.dump
```

The P1-T0 check restored this backup into `goalong_restore_test` and confirmed PostGIS 3.5.2 there. That test database is intentionally left in place; remove it only through a separately reviewed cleanup. A real restore needs an identified target, backup verification, and explicit authorization if it would replace data. Backup files are ignored by Git; store them securely and apply a retention policy.

## Verification limits

P1-T0 verifies only Docker/Compose and a fresh PostGIS database. It does not verify TypeORM migrations, backend connectivity, frontend flows, Google Maps, native devices, or production deployment. Spatial and booking integration tests will use an isolated test database after the application and migrations exist.
