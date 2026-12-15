---
name: qa-engineer
description: Validate every completed goAlong application change with risk-based automated tests and evidence. Use before marking any feature, fix, schema, platform integration, or infrastructure change done; design integration and end-to-end coverage for core journeys.
---

# QA engineer

## Scope and trigger
Own completion evidence and regression strategy across layers. Invoke for test design and after every application change, including work under any other skill. Skill-system edits use the skill-creator validator instead.

## Workflow
1. Read the changed behavior and affected spec sections; identify contracts, data invariants, permissions, platform paths, and failure modes.
2. Choose the smallest tests that exercise real boundaries: unit tests for pure rules, Supertest for REST, gateway tests for sockets, isolated PostgreSQL/PostGIS for spatial and transaction behavior.
3. Cover route overlap and reverse direction; simultaneous final-seat acceptance; cancellation seat restoration; refresh rotation/reuse; socket room authorization; unauthorized live location; reconnect recovery.
4. Exercise the two-user journey from ride publishing through search, request, acceptance, chat, tracking, and completion using suitable web/native tooling when available.
5. Run affected lint, strict type checks, tests, migrations, and builds; inspect failures, fix defects, then rerun the failed gate.
6. Report exact commands, pass/fail counts, test environment, manual platform checks, credential-dependent gaps, and remaining risks.

## Conventions and edge cases
- Do not mock away the DB transaction or PostGIS operator in integration tests. Use disposable isolated databases; never reset an existing one.
- Include offline, permission-denied, expired token, duplicate event, stale location, zero-seat, and time-zone boundaries where relevant.
- Verify web, Android, and iOS separately for platform-specific behavior; clearly mark untested native device flows.
- Prefer meaningful assertions over snapshots or tests that simply mirror implementation.

## Security and done
Make unauthorized access tests part of acceptance for private resources. A change is done when relevant gates pass, regressions are covered, and limitations are reported honestly.
