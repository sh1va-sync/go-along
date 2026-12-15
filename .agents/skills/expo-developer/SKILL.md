---
name: expo-developer
description: Implement and maintain goAlong's shared Expo React Native application across Android, iOS, and web. Use for Expo Router, screens, forms, data fetching, state, SecureStore, notifications, location permissions, and platform-specific client code.
---

# Expo developer

## Scope and trigger
Own client implementation and platform behavior. Invoke for any change under the planned `frontend/` tree; pair with map, real-time, security, or design skills when those surfaces are touched.

## Workflow
1. Inspect installed Expo SDK, dependency compatibility, app config, routes, tests, and platform files before editing.
2. Build typed feature contracts and Zod form schemas; use React Hook Form for forms, TanStack Query for server state, and Zustand only for lightweight client state.
3. Implement Expo Router navigation and shared components with NativeWind. Isolate native and web differences using `.native` and `.web` modules where needed.
4. Handle credentials through platform-appropriate storage, restore sessions safely, and clear sensitive cache on logout or account change.
5. Implement explicit loading, errors, retries, optimistic updates with rollback, and refetch after socket reconnect.
6. Verify web, Android, and iOS behavior; use development builds when native maps or background location require native configuration.

## Conventions and edge cases
- Do not assume native modules, mobile push, background location, or map views work on web. Provide a browser-specific path.
- Handle denied or limited permissions, app foreground/background changes, offline startup, deep links, and stale requests.
- Keep authenticated API and socket clients centralized; avoid duplicate refresh races and duplicate submissions.
- Do not hardcode successful data to make screens appear functional.

## Security and validation
Use SecureStore for native secrets; prefer HttpOnly refresh cookies on web with server-side CSRF/CORS protections. Avoid sensitive values in URLs, logs, or persistent web storage. Run strict type checks, relevant component tests, and platform smoke checks; use `qa-engineer`.

## Done
The client flow reaches real backend contracts, handles all supported platforms and failure states, and reports any untested device behavior.
