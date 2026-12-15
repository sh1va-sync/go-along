# goAlong design system foundation

P1-T4 establishes a light-first shared visual system for Expo native and web. The source of truth for React Native Paper colours, spacing, radius, typography, and elevation is `frontend/src/theme/tokens.ts`. `frontend/tailwind.config.js` exposes matching brand colours for NativeWind utilities. Dark mode is optional in the spec and is not implemented yet.

## Direction

Use a calm green primary for trust and movement, white surfaces on a pale canvas, clear type hierarchy, generous touch targets, and restrained decoration. The primary `#166534` is paired with white for primary actions. Muted text was darkened from the spec's suggested `#64748B` to `#475569` for more readable small text. Borders use `#CBD5E1` for definition. Error and warning foregrounds are darker than the spec's suggestions when shown on pale feedback backgrounds.

## Navigation and responsive behavior

Five destinations have stable Expo Router paths: `/explore`, `/my-rides`, `/publish`, `/messages`, `/profile`. The root renders Explore through the shared layout, and `/explore` remains an alias. Publish is visually prominent. Native phone navigation sits at the bottom; native wide layouts use a sidebar. Web uses a top header, with horizontal icon-and-label controls at desktop widths and a compact five-item row at narrow widths. Main content is scrollable and constrained to 960 pixels. Explore changes its main content from a single column to two columns when the available window reaches 1100 pixels. Links expose labels and current-page state to assistive technology. Navigation links use static layout styles so Expo Router's link wrapper retains their intended widths.

## Reusable pieces

- `AppButton`: Paper button with a 48-pixel minimum action height and contained, outlined, or text variants.
- `AppTextField`: outlined Paper input for future validated forms.
- `StatePanel`: explicit empty, error, and success presentation with optional recovery action.
- `LoadingSkeleton`: static loading placeholder with a text label, so reduced motion needs no alternate animation.
- `Screen`: responsive page width and hierarchy. `PendingFeature` clearly labels routes that have no product API yet.

Explore checks the real backend readiness endpoint through TanStack Query and shows loading, failure with retry, or success. The rest of the five destinations are navigation foundations only; they do not claim real rides, messages, accounts, search, or publishing. Map and location UI remain for later tasks. No private data is rendered in these placeholders.

## Follow-up checks

Review narrow phone, large phone, and desktop widths, plus keyboard navigation and screen reader labels on actual devices. Native iOS/Android rendering and any future dark palette need their own checks before claiming completion.
