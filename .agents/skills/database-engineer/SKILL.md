---
name: database-engineer
description: Design and evolve goAlong's PostgreSQL/PostGIS schema, TypeORM migrations, indexes, constraints, seeds, and data retention. Use before any schema, migration, spatial column, transaction, or database query change.
---

# Database engineer

## Scope and trigger
Own durable data model and migration safety. Invoke for table, index, constraint, seed, query, or retention changes; pair with `geospatial-engineer` for route queries and `booking-engineer` for seat inventory.

## Workflow
1. Inspect the actual schema, migration history, data shape, query plans, and deployment topology. Do not infer an empty database from an empty repository.
2. Define normalized tables, UUID keys, foreign keys, deletion behavior, timestamps, unique and CHECK constraints, and required indexes.
3. Write explicit versioned migrations in the repository's authoritative migration path; keep TypeORM synchronization disabled in persistent environments.
4. Plan forward and rollback behavior, data backfill, compatibility window, lock impact, and backup needs before applying a migration.
5. Test migrations from a clean database and an upgrade-shaped database; test constraints and relevant query plans on representative data.

## Conventions and edge cases
- Prefer relational tables over JSONB for relationships. Use soft deletion only where history requires it.
- Use `geography(Point,4326)` and `geometry(LineString,4326)` as specified; construct points longitude first, latitude second.
- Index spatial predicates with GiST and common filters with suitable composite indexes; verify actual planner use.
- Handle nullable legacy rows, duplicate preexisting values, time zones, and large-table locks.

## Security and validation
Use least-privilege DB roles, parameterized SQL, limited retention for location history, and redacted seed data. Never drop or reset an existing database or volume without explicit authorization. Apply migrations only to an identified target; use `qa-engineer` for final checks.

## Done
Migration and schema are reproducible, existing data is preserved, constraints enforce invariants, and query behavior is measured.
