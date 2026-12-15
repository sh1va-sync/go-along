---
name: realtime-engineer
description: Implement goAlong Socket.IO delivery for bookings, ride updates, chat, notifications, and live vehicle tracking. Use for gateways, room membership, socket authorization, reconnection, event contracts, or real-time location transport.
---

# Realtime engineer

## Scope and trigger
Own socket transport and delivery semantics. Invoke for gateway, client socket, chat, notification, or tracking event changes. Let booking and security skills own business transitions and identity policy.

## Workflow
1. Inspect persisted source of truth, event contract, current gateway, and client reconnect behavior.
2. Authenticate the handshake; bind user identity server-side. Recheck authorization on room joins and every sensitive event, including after booking or session changes.
3. Validate payloads, rate-limit noisy events, acknowledge commands, and assign IDs for deduplication and retries.
4. Commit durable changes before publishing events. Use user, ride, and chat rooms only after server-side membership checks.
5. On reconnect, refresh credentials, resubscribe after reauthorization, and refetch authoritative state to recover missed events.
6. Test disconnect, token expiry, revoked sessions, membership loss, duplicate delivery, and reordered messages.

## Conventions and edge cases
- Do not use Socket.IO as the database. Persist chat history and booking state; typing and presence may be ephemeral.
- Remove cancelled/rejected passengers from private chat and tracking access immediately; handle sockets already in rooms.
- For live location, verify driver ownership and active ride; reject stale or invalid coordinates, store sampled history, and broadcast only to authorized participants.
- End tracking and room access on ride completion/cancellation. Bound location update frequency and retention.

## Security and validation
Never accept a client-supplied user ID as authority or broadcast private data to public ride viewers. Test unauthorized join/send/read and location access with real gateway integration; use `qa-engineer`.

## Done
Events are authorized, recoverable, documented, and consistent with committed state under reconnect and membership changes.
