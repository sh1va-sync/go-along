# Google Maps Platform setup

P3-T0 implements a server-side Google provider, Expo native key configuration and browser key access. P3-T1 owns the map view, P3-T2 owns location selection and its API boundary, and P3-T3 owns route selection and persistent geometry provenance.

## Credentials and restrictions

Use separate client and server Google Cloud projects where practical. Select the intended billing account and review its applicable Maps agreement before enabling the paid APIs. Create a distinct key for each row in Google Cloud Console under Google Maps Platform → Keys & Credentials. Apply both the application and API restrictions before using a standard key. [Google key security guidance](https://developers.google.com/maps/api-security-best-practices)

| Key in local environment | Application restriction | API restrictions |
| --- | --- | --- |
| `frontend/.env` → `GOOGLE_MAPS_ANDROID_API_KEY` | Android package `com.goalong.dev` and the SHA-1 of the signing certificate for the intended development/release binary | Maps SDK for Android |
| `frontend/.env` → `GOOGLE_MAPS_IOS_API_KEY` | iOS bundle identifier `com.goalong.dev` | Maps SDK for iOS |
| `frontend/.env` → `EXPO_PUBLIC_GOOGLE_MAPS_WEB_API_KEY` | Exact approved frontend website referrers, such as `http://localhost:8081/*` in development and the production HTTPS origin | Maps JavaScript API |
| `backend/.env` → `GOOGLE_MAPS_SERVER_API_KEY` | Stable public outbound server IP or approved CIDR | Places API (New), Routes API and Geocoding API |

Enable the listed APIs only in their intended projects. The Android certificate must match the build that is installed. The web referrer is the browser frontend, and the server IP is its egress address to Google. A tunnel hostname used for inbound API access does not determine that egress. Use separate development and release credentials as appropriate. All Places autocomplete and selection calls use the same server project.

Template variables are in `frontend/.env.example` and `backend/.env.example`. Fill the ignored local files. The dynamic Expo configuration passes the two native keys to the SDK-compatible react-native-maps plugin. Build-time native values and the browser key are client identifiers, so the platform restrictions protect them. Rebuild the native app after changing its keys. Keep the server key exclusively in the backend environment or server secret manager. The browser loader will read only `EXPO_PUBLIC_GOOGLE_MAPS_WEB_API_KEY`. The configuration rejects a malformed key or duplicate client keys. Check in the Cloud console that the server key is distinct as well.

For no-cost early prototyping, eligible personal Google accounts can request a [Maps Demo Key](https://developers.google.com/maps/demo-key). It supports a limited daily allowance for Maps JavaScript, Places New, Compute Routes and Geocoding v4, subject to the demo terms. It is intended for prototypes, and native SDKs require their own supported credentials. You can use it in an isolated backend-only smoke run before configuring standard restricted keys. The standard four-key configuration remains the deployment target.

## Quotas and cost controls

The current single-process adapter has the following configurable, fixed-minute attempt limits. A failed attempt also consumes its local budget. It uses a ten-second request deadline and performs no automatic retry.

| Backend environment variable | Default requests/minute |
| --- | ---: |
| `GOOGLE_MAPS_AUTOCOMPLETE_RPM` | 60 |
| `GOOGLE_MAPS_DETAILS_RPM` | 30 |
| `GOOGLE_MAPS_ROUTES_RPM` | 20 |
| `GOOGLE_MAPS_GEOCODING_RPM` | 30 (forward and reverse combined) |

In Cloud Console → Quotas, select each enabled API, set conservative daily/minute limits wherever supported, and set usage alerts before live tests. Places New has method-specific project limits. Configure billing alerts at an approved spending amount and monitor the actual billed SKUs. Alerts-only budgets provide notifications. Quotas or supported spending caps are needed to limit consumption. Replicas share the Cloud project limits, and the local counters reset with the process. [Places quotas](https://developers.google.com/maps/documentation/places/web-service/usage-and-billing), [Routes quotas](https://developers.google.com/maps/documentation/routes/usage-and-billing), [Geocoding quotas](https://developers.google.com/maps/documentation/geocoding/usage-and-billing), [billing budgets](https://docs.cloud.google.com/billing/docs/how-to/budgets).

P3-T2 must debounce input for approximately 300–500 ms, require user interaction, discard stale results, bound per-actor requests and avoid requests for fewer than two characters. Create a new UUID v4 session token per autocomplete session, attach it to each search and its chosen Place Details request, then discard it. P3-T3 must compute routes on demand. The adapter requests only the fields it needs, caps intermediate stops at ten, retains their order, and uses a traffic-unaware driving estimate. Google returns alternatives only for routes without intermediate stops. [Places session tokens](https://developers.google.com/maps/documentation/places/web-service/place-session-tokens), [Routes reference](https://developers.google.com/maps/documentation/routes/reference/rest/v2/TopLevel/computeRoutes).

## Backend integration contract

`MapsModule` exports the injected singleton `GoogleMapsProvider`. The module has no HTTP controller yet. Future Nest endpoints must apply validated request DTOs, appropriate access control and throttling, translate the safe error codes and use `Cache-Control: no-store`. The provider accepts typed, runtime-validated inputs and validates the returned fields. It calls these fixed services over HTTPS with an API key header and a field mask.

| Method | Google API | Output data |
| --- | --- | --- |
| `autocomplete` | Places New autocomplete | Place IDs and main/secondary text, with optional circular location bias |
| `placeDetails` | Places New details | Place ID, formatted address, coordinates and third-party credits |
| `geocode` | Geocoding v4 address | Matching place IDs, addresses and coordinates |
| `reverseGeocode` | Geocoding v4 location | Matching place IDs, addresses and coordinates |
| `computeRoutes` | Routes v2 Compute Routes | Preview polylines, metres and seconds, plus whether alternatives were requested |

The return envelope carries `provider: 'google-maps'`, `persistence: 'preview-only'`, attribution and typed data. Empty result arrays are valid. The provider rejects missing keys, invalid or malformed data, authentication/billing denial, quota exhaustion, network failures and non-success responses with safe codes. Test-mode injection disables external Maps calls. Future HTTP mappings should use 400 for bad input, 404 for a missing place, 429 for exhausted local or upstream quota, 503 for unavailable/denied configuration or network, and 502 for upstream rejection or invalid response. Provider request bodies, credentials, raw errors and personal locations stay out of logs.

## Attribution and privacy

For map rendering retain the map's visible built-in branding and copyright notices. For standalone Google results, use Google's official attribution logo when space allows and the approved Google Maps text treatment when constrained. Keep credits next to their content and visually separate it from goAlong and other provider data. Show the returned third-party names and links and any route copyright notice. Publish the application's privacy policy and terms linked to Google's policies before public Maps use. [Places policies](https://developers.google.com/maps/documentation/places/web-service/policies), [Routes policies](https://developers.google.com/maps/documentation/routes/policies), [route response copyright](https://developers.google.com/maps/documentation/routes/understand-route-response), [Geocoding policies](https://developers.google.com/maps/documentation/geocoding/policies).

## Durable route storage decision

Reviewed the general Google Maps Platform terms and service-specific terms, including sections 3.2.3, 6, 15 and 20, on 2026-12-18. Confirm the applicable agreement for the actual account (EEA billing addresses have separate terms).

The terms generally restrict retention, indexing and derived content. The service-specific clauses allow up to 30 days of some coordinate caching for Places, Routes and Geocoding, and certain user-isolated geocoding data can have a narrower indefinite-use exception. These exceptions do not establish a right to build a shared persistent route-matching index from Google route results. Place IDs have a documented storage exemption. [General terms](https://cloud.google.com/maps-platform/terms), [service-specific terms](https://cloud.google.com/maps-platform/terms/maps-service-terms), [Routes policies](https://developers.google.com/maps/documentation/routes/policies).

goAlong adopts a conservative provider boundary:

- Use Google data for transient, user-initiated previews in the Google experience. Keep permitted place IDs for later fresh lookup. Discard other provider content, including addresses, coordinates, route geometry, duration and distance, at the end of the interaction. Use in-memory state only and avoid persistent query caches and analytics copies.
- Persist ride labels and anchor coordinates only when independently supplied by the user or sourced under a separate compatible license. A Google result, its decoded polyline, derived route index and coordinates from Google lookups are ineligible for the durable PostGIS ride dataset.
- Implement a persistence-compatible source in P3-T3 before P3-T4 route persistence. Select a self-hosted [OSRM](https://project-osrm.org/docs/v5.24.0/api/) engine with independently obtained [OpenStreetMap data](https://www.openstreetmap.org/copyright) as the candidate. The source must return its own route from independently sourced anchors. Confirm the selected route from that source, keep source and dataset version, display © OpenStreetMap contributors with a link to its license, and fulfill applicable ODbL obligations. Separate OSM-derived artifacts from private user records and review the database/Produced Work sharing requirements before public release. [OSM attribution guidance](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines), [OSM Produced Work guidance](https://osmfoundation.org/wiki/Licence/Community_Guidelines/Produced_Work_-_Guideline).
- Keep Google preview and independently routed matching experiences separate. A Google route preview is advisory and may differ from the independently computed matching route. Use a display arrangement consistent with both providers' terms and verify the attribution and licensing before exposing the durable geometry. Written licensing permission would be needed to change the Google persistence policy.

The alternative engine, independent geocoder/pins, and durable provenance enforcement belong to P3-T3/P3-T4. Publishing must wait for a verified persistence-compatible source. This task adds no route database schema.

## Manual verification

1. Obtain and restrict the keys, configure the two local environment files, and set project quotas and billing alerts with the intended account. Check each project restriction in the console.
2. From `backend/`, run `npm run build`. When ready to consume live API quota, run `npm run maps:smoke`. This sends five requests with public landmark inputs when all steps succeed and prints only a pass/error summary.
3. After P3-T1, build Android and iOS development binaries against the intended signing IDs and test map rendering, attribution and a denied key. Test the Maps JS loader on an allowed web origin, then an unapproved origin. Verify quota denial and offline recovery using a bounded test project.
4. After P3-T2/P3-T3, verify the autocomplete session lifecycle, selected location, route alternatives and ordered stops on each platform. Confirm request counts and absence of Google-derived data in durable storage.

At completion of P3-T0, live credentials, account-specific restrictions, billing, actual provider calls, native map rendering and browser map rendering remain unverified.
