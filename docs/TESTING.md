# Testing and CI

P1-T5 establishes repeatable quality gates for the foundation. Future feature tasks must add tests at their real API, database, socket, and platform boundaries.

## Local commands

Run from each package directory after `npm ci`:

| Package | Command | Purpose |
| --- | --- | --- |
| `backend/` | `npm run lint`, `npm run typecheck`, `npm run build` | Static checks and compiled output |
| `backend/` | `npm run test:jest:unit` | Pure configuration test; no database needed |
| `backend/` | `npm test` | Supertest against Nest and a real PostGIS connection |
| `backend/` | `npm run test:jest` | Database-free configuration test |
| `backend/` | `npm run test:migrations` | Foundation migration assertions in a named `goalong_test_*` database |
| `frontend/` | `npx expo customize tsconfig.json`, `npm run typecheck`, `npm run lint` | Generate ignored typed routes and check strict client code |
| `frontend/` | `npm test`, `npm run test:ui`, `npm run build:web` | API configuration tests, React Native component feedback tests, and web export |

The backend integration suites read `backend/.env`; set `GOALONG_TEST_DB` to a disposable, migrated `goalong_test_*` database. The registration suite overrides `DB_NAME` with that guarded name and writes isolated test accounts. `test:migrations` also requires `GOALONG_TEST_DB` and reads `database/.env` for the owner. Do not run the integration suites against `goalong_dev` or `carpool_db`. The migration runner remains explicit and never runs on app startup.

## Isolated database setup

`.github/workflows/quality.yml` creates a fresh CI PostGIS container bound to `127.0.0.1:5433`. A generated password stays in a temporary runner file; `backend/scripts/setup-test-db.mjs` accepts only `NODE_ENV=test`, a `goalong_test_*` target, and a 64-character generated admin password. It refuses an existing database or runtime role. It writes restricted credentials to ignored `.env.ci` files with create-only flags. The workflow copies those into ignored `.env` files on its fresh checkout, applies authoritative migrations to the named test database, then runs Supertest, Jest, and migration checks. No development database or volume is mounted in CI.

To reproduce this path locally, use a fresh isolated PostGIS container and an unused port, set `NODE_ENV=test`, `GOALONG_TEST_DB=goalong_test_<unique>`, `GOALONG_TEST_DB_PORT=<port>`, and `GOALONG_TEST_ADMIN_PASSWORD=<new 64-character hex value>` for `node scripts/setup-test-db.mjs` from `backend/`. Ensure `backend/.env.ci` and `database/.env.ci` do not already exist. Inspect the generated files privately, then load their settings for the backend and migration commands. The script never resets or deletes an existing database. Do not copy generated test settings over existing development `.env` files.

The backend CI job runs migration assertions and real Nest/Supertest HTTP checks with Node's native test runner. NestJS 12's ES modules do not load through this backend's Jest CommonJS runtime, so Jest covers the pure configuration check. Native device tests and full two-user end-to-end flows remain for later tasks, when their product features exist.

GitHub Actions [run 49795353205](https://github.com/sh1va-sync/go-along/actions/runs/49795353205) passed both jobs on 2026-12-16. The backend job completed the fresh PostGIS setup, migration assertion, eight HTTP checks, and Jest configuration test; the frontend job completed its lint, typecheck, tests, and web export. The hosted run does not verify a physical iOS or Android device.
