---
name: frontend-designer
description: Design goAlong's mobile and web interactions, visual system, accessibility, and responsive states. Use for screens, navigation, forms, maps UI, ride cards, chat presentation, and any visual or interaction change.
---

# Frontend designer

## Scope and trigger
Own user-facing structure and behavior for Android, iOS, and web. Invoke when a screen, flow, component, content hierarchy, or interaction changes; pair with `expo-developer` for implementation.

## Workflow
1. Read the spec's journey and design sections; inspect existing theme, components, and screen states.
2. Map the task, primary action, navigation path, and information priority for phone and wider web layouts.
3. Define reusable tokens and component variants for NativeWind and the chosen cross-platform component library.
4. Design loading, empty, error, offline, permission-denied, pending, success, and stale-data states before polishing the happy path.
5. Specify accessible labels, focus order, touch targets, contrast, text scaling, keyboard behavior, and motion alternatives.
6. Review screenshots or running screens at narrow phone, large phone, and desktop widths; adjust for safe areas and platform conventions.

## Conventions and edge cases
- Make origin, destination, departure, seats, contribution, and booking status legible without relying on color alone.
- Expose map information in text and accessible controls; maps cannot be the only way to understand a route.
- Clarify when location is approximate, stale, or unavailable. Never present interpolated marker motion as a new GPS fix.
- Preserve form values and recovery actions after network failure; prevent duplicate booking taps while a request is in flight.

## Security and validation
Avoid displaying private contact, chat, or live location data outside authorized contexts. Validate with accessibility checks, responsive review, and focused component tests; use `qa-engineer` at completion.

## Done
The flow is understandable and operable across supported screen sizes and input modes, with explicit non-happy states and no privacy leaks.
