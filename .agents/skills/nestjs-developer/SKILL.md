---
name: nestjs-developer
description: Implement goAlong's NestJS modular monolith, REST contracts, validation, services, jobs, and OpenAPI documentation. Use for backend endpoints or service changes, including rides, users, notifications, and health checks.
---

# NestJS developer

## Scope and trigger
Own HTTP modules, application services, scheduled tasks, and backend integration boundaries. Invoke for changes under planned `backend/` code; use booking, geospatial, real-time, and security skills for their domains.

## Workflow
1. Inspect modules, controllers, DTOs, providers, migrations, and existing tests. Identify the authoritative data and actor.
2. Define request and response contracts with typed DTOs, `class-validator`, transformation, pagination, and Swagger examples.
3. Put business rules in services and persistence behind explicit repository or query methods. Keep controllers thin.
4. Apply resource ownership checks and clear error mapping at each entry point; use transactions where a workflow spans writes.
5. Add structured, redacted logs and health signals. Make scheduled work idempotent and safe to retry.
6. Add unit tests for pure rules and Supertest integration tests for HTTP, persistence, and authorization.

## Conventions and edge cases
- Use the modular monolith and strict TypeScript; avoid unnecessary microservices or generic abstractions.
- Validate date/time zones, pagination bounds, duplicate requests, deleted resources, and state transitions.
- Return stable error codes and avoid leaking whether private resources exist.
- Persist state before emitting socket or push notifications; repairable delivery follows committed data.

## Security and validation
Use guards, DTO allowlists, parameterized queries, rate limits, and configuration validation. Do not trust client-calculated price, seats, route, or role. Run lint, type checks, service tests, and affected integration tests; apply `qa-engineer`.

## Done
The endpoint is documented, authorized, validated, integrated with real persistence, and covered for success and failure paths.
