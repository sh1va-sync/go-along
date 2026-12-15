---
name: google-maps-engineer
description: Integrate Google Maps Platform for goAlong on Android, iOS, web, and backend. Use for maps, Places autocomplete, Place Details, Routes, geocoding, API keys, route geometry, or map-related billing and attribution.
---

# Google Maps engineer

## Scope and trigger
Own provider integration and shared map contract. Invoke for any Google Maps Platform or map UI adapter change; pair with `expo-developer` and `geospatial-engineer` where routes reach PostGIS.

## Workflow
1. Check current SDK compatibility, provider terms, key restrictions, app identifiers, enabled APIs, quotas, and credentials available in the target environment.
2. Define a shared map interface for markers, polylines, camera, bounds, current position, and interactions; implement native and web adapters separately.
3. On native, configure the Google provider through the compatible map library and Expo development build. On web, load the Maps JavaScript API only in the browser.
4. Implement debounced Places (New) autocomplete with session tokens, region bias, Place Details on selection, and permission-denied fallback.
5. Fetch route alternatives and waypoints, display attribution, decode selected geometry, and pass only provider-permitted data to persistence.
6. Test with configured credentials on each platform; separately verify invalid keys, quota errors, offline behavior, and missing billing.

## Conventions and edge cases
- Use distinct restricted web, Android, iOS, and server credentials; never put server keys in the client bundle.
- Avoid per-keystroke, per-render, or per-GPS-fix API requests. Bound and debounce calls; cache only as provider terms permit.
- Preserve Place ID and display details only where allowed. Document storage limits for route and place data before designing long-term persistence.
- A test adapter is clearly labeled; do not report live integration as verified without real credentials.

## Security and validation
Restrict keys by application identity and API, set quota alerts, and prevent sensitive route/location data from appearing in logs. Run native/web smoke checks and provider error tests; apply `qa-engineer`.

## Done
All platform adapters satisfy the shared contract, provider usage is compliant and cost-aware, and credential-dependent gaps are explicit.
