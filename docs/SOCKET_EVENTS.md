# Socket.IO contract draft (P0-T2)

These events and payload shapes are planned, not implemented. Authenticate the handshake, bind identity server-side, validate every event DTO, recheck resource access for each sensitive command and room join, rate-limit noisy events, and acknowledge commands with a stable success/error envelope. Database commits precede broadcasts. On reconnect, refresh credentials, reauthorize rooms, and refetch REST state.

| Room | Members and purpose |
| --- | --- |
| `user:{userId}` | Authenticated user only; personal booking and notification delivery |
| `ride:{rideId}` | Driver and current confirmed passengers for private ride updates/location; public discovery never joins |
| `chat:{conversationId}` | Driver and current confirmed passengers; membership removed on cancellation/rejection |

| Event | Direction and minimal validated payload | Persistence / authorization |
| --- | --- | --- |
| `booking:requested` | Server → driver; booking ID, ride ID, status, event ID/time | Persist request first; driver only |
| `booking:accepted`, `booking:rejected`, `booking:cancelled` | Server → driver and affected passenger only; booking ID, status, event ID/time | Committed booking state; membership updated before private delivery; other members receive only a suitable ride/chat update |
| `ride:updated`, `ride:started`, `ride:completed`, `ride:cancelled` | Server → authorized participants; ride ID, status/version, event ID/time | Committed ride state; clients refetch details |
| `location:update` | Driver → server; ride ID, latitude, longitude, timestamp, optional heading/speed/accuracy and client ID | Active ride and driver ownership; reject invalid/stale fixes, sample history |
| `location:updated` | Server → current ride participants; ride ID, location, timestamp, event ID | Current authorized members only; stop at ride end/cancel |
| `chat:send` | Member → server; conversation ID, client message ID, bounded text | Validate current membership; persist once using retry key |
| `chat:message` | Server → chat members; persisted message ID, sender projection, text, timestamp, event ID | Deliver only after persistence |
| `chat:typing` | Member ↔ server ↔ members; conversation ID, short-lived typing state | Ephemeral, rate-limited and membership checked |
| `chat:read` | Member → server; conversation ID, last read message ID | Persist read cursor, then acknowledge/broadcast if authorized |
| `notification:new` | Server → recipient; notification ID, type, resource ID, event ID/time | Persist inbox record first; recipient only |

Final implementation must define versioned DTO schemas, ack/error codes, event IDs for deduplication, token expiry behavior, disconnect cleanup, and retry/resubscription tests. Socket room membership is a delivery optimization, never proof of authorization. Cancelled or rejected participants must lose access even on already connected sockets.
