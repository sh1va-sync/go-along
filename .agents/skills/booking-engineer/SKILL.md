---
name: booking-engineer
description: Implement goAlong seat requests, booking state transitions, driver approval, cancellation, expiry, and capacity accounting. Use for any booking or ride-inventory change, especially final-seat concurrency and idempotency.
---

# Booking engineer

## Scope and trigger
Own booking state machine and seat invariants. Invoke for requests, acceptance, rejection, cancellation, expiry, pickup/drop-off, or inventory changes; pair with `database-engineer` for constraints and `realtime-engineer` for post-commit delivery.

## Workflow
1. Read current ride and booking models; define legal transitions among `PENDING`, `CONFIRMED`, `REJECTED`, `CANCELLED`, `EXPIRED`, `PICKED_UP`, `DROPPED_OFF`, `COMPLETED`, and `NO_SHOW`.
2. Specify actor and ride-state preconditions, duplicate-request rule, seat quantity bounds, expiration behavior, and idempotency key semantics.
3. For acceptance, begin a DB transaction, lock the ride/inventory row, reread statuses and seats, confirm once, decrement inventory, and commit.
4. Restore seats exactly once on eligible cancellation; do not reserve seats permanently for pending requests. Initial inventory spans the whole ride, even when pickup/drop-off cover a segment.
5. Publish booking notifications only after commit and make retry/delivery failures repairable from persisted state.
6. Test legal and illegal transitions, multi-seat requests, duplicate retries, cancel races, and two concurrent acceptances for the final seat using real PostgreSQL.

## Conventions and edge cases
- Keep ride lifecycle separate from availability; zero seats does not change `PUBLISHED` to a new lifecycle state.
- Validate transitions on the server, not only the UI. Use a database CHECK constraint or equivalent to prevent negative seats.
- Resolve driver edits, ride cancellation, expired requests, and already-confirmed bookings explicitly.
- Make transaction lock ordering consistent to reduce deadlocks; return a stable conflict response when capacity is gone.

## Security and validation
Check driver ownership and passenger identity per operation; avoid leaking other passengers' requests. Run concurrency integration tests in isolated PostgreSQL and apply `qa-engineer`.

## Done
Every transition is authorized and idempotent; simultaneous requests cannot oversell or double-restore seats.
