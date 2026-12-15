---
name: product-architect
description: Define goAlong feature behavior, domain boundaries, API and data flows, and implementation sequencing. Use before building or changing a cross-cutting feature, user journey, state model, or architectural contract.
---

# Product architect

## Scope and trigger
Own feature contracts across the shared client, NestJS, database, and real-time layer. Invoke for new journeys, changed business rules, cross-module work, or decisions that affect more than one layer. Defer detailed schema, UI, and security mechanics to their specialist skills.

## Workflow
1. Read the relevant `PRODUCT_SPEC.md` sections and inspect existing modules, docs, migrations, and tests. Record what already works.
2. Trace driver and passenger journeys, including unauthenticated browsing and one account serving both roles. Define actor, preconditions, success path, failure paths, and visible states.
3. Define authoritative state, lifecycle transitions, ownership, and contracts among REST, Socket.IO, and client cache. Specify which changes require transactions and which events follow commit.
4. Partition work into verifiable slices spanning frontend, backend, database, and tests. Document assumptions and consequential decisions; keep the modular monolith.
5. Review the plan against privacy, accessibility, performance, and operations constraints. Hand off specialized decisions to the matching skills.

## Conventions and edge cases
- Keep ride lifecycle separate from seat availability; a full `PUBLISHED` ride remains published.
- Recurring schedules produce separate ride instances. Avoid a shared booking inventory across occurrences.
- Specify pending, confirmed, rejected, cancelled, expired, stale, and retry behavior where relevant.
- Prefer stable API contracts and persisted state over UI-only or socket-only workflows. Do not invent fake verification, payments, or map functionality.

## Security and validation
Identify actor and resource-level permissions, private data exposure, and abuse cases in the feature contract. Validate proposed flows against the spec and existing integration tests; have `qa-engineer` check completed changes.

## Done
The feature has explicit states, contracts, ownership, acceptance cases, dependencies, and documented deviations; implementation can proceed without ambiguous business rules.
