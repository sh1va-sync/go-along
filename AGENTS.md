# goAlong engineering rules

Read `PRODUCT_SPEC.md` and inspect the affected repository files before planning or changing application code. The spec defines product behavior; record material design decisions and any deliberate deviation in `docs/DECISIONS.md` when that directory exists. Do not treat planned paths as existing implementations.

## Skill gate

Before implementing a feature or modifying its architecture, read the applicable repository skill at `.agents/skills/<name>/SKILL.md` and follow its workflow. Choose all applicable skills for work that crosses boundaries:

| Work | Required skill |
| --- | --- |
| Product behavior, domain boundaries, API or data-flow decisions | `product-architect` |
| Visual system, interaction, accessibility, responsive layouts | `frontend-designer` |
| Expo, React Native, Expo Router, platform code | `expo-developer` |
| NestJS REST modules, DTOs, services, jobs | `nestjs-developer` |
| PostgreSQL, PostGIS schema, TypeORM migrations | `database-engineer` |
| Route matching, spatial queries, distance ranking | `geospatial-engineer` |
| Google Maps, Places, Routes, geocoding, map adapters | `google-maps-engineer` |
| Socket.IO, chat, presence, live location transport | `realtime-engineer` |
| Seat requests, inventory, booking and ride transitions | `booking-engineer` |
| Auth, sessions, permissions, secrets, privacy, abuse protection | `security-engineer` |
| Docker, configuration, CI, deployment, operations | `devops-engineer` |
| Test design, regression checks, completion validation | `qa-engineer` |

Read `qa-engineer` before validation and apply it to every completed application change, including changes made under other skills. Planning and skill-system maintenance do not start application implementation.

## Repository-wide constraints

- Preserve existing code, containers, databases, and volumes. Inspect Docker state before provisioning; never run down with volume removal, database reset, schema drop, or destructive migration without explicit authorization.
- Use the spec's shared Expo React Native app for Android, iOS, and web; NestJS modular monolith; PostgreSQL/PostGIS; TypeORM migrations; and Socket.IO. Do not introduce Redis or distributed infrastructure without a demonstrated need.
- Keep TypeScript strict. Use explicit contracts and validation at API and socket boundaries. The database is authoritative for rides, bookings, chat, and sessions; sockets deliver changes and clients refetch after reconnect.
- Preserve data integrity with database constraints and transactions. Never derive seat availability solely from a cached client value. Treat location and private ride communications as participant-only data.
- Keep secrets out of source, logs, and client bundles. Use separate restricted Google API credentials by platform. Follow provider data storage and attribution terms.
- Test behavior at its real boundary: isolated PostgreSQL/PostGIS for spatial and transaction integration tests, and appropriate web/native checks for platform behavior. Report tests actually run and platform or credential gaps without claiming unverified functionality.
- Make targeted changes, update relevant documentation and status, and leave application files untouched when the task is limited to planning or skills.
