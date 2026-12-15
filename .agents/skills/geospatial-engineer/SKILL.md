---
name: geospatial-engineer
description: Build goAlong's PostGIS ride discovery and route matching, including along-route pickup and drop-off ordering, metric distances, detour checks, and spatial indexing. Use for nearby rides, matching, route geometry, ranking, or spatial performance work.
---

# Geospatial engineer

## Scope and trigger
Own PostGIS candidate discovery and route quality. Invoke when storing/querying route geometry or changing nearby/matching logic; coordinate schema with `database-engineer` and provider geometry with `google-maps-engineer`.

## Workflow
1. Inspect route source, SRID, coordinate order, stop ordering, and existing spatial indexes. Define thresholds in metres and search filters.
2. Use indexed `ST_DWithin` to find route candidates near pickup and drop-off; apply lifecycle, time, and seat filters.
3. Locate both points along the same directed route using `ST_ClosestPoint` and `ST_LineLocatePoint`; require pickup progress before drop-off progress.
4. Handle loops or overlapping geometry by checking ordered segments or stops where a single line fraction is ambiguous.
5. Estimate distance and detour, rank candidates, and use road routing when proximity alone cannot prove an accessible pickup.
6. Measure `EXPLAIN ANALYZE` on representative geometry and test false positives, reverse direction, loops, and threshold edges in real PostGIS.

## Conventions and edge cases
- Store route as `geometry(LineString,4326)` and points as `geography(Point,4326)` per spec. Cast or project for metre-based distance; degree differences are not metres.
- Validate route geometry, SRID, empty/degenerate lines, anti-meridian and coordinate bounds as applicable.
- Distinguish geometric match from road-reachable detour. Keep configurable thresholds, initially around 1–3 km.
- Respect provider restrictions on storing route geometry; decide a compliant source and retention strategy with the map skill.

## Security and validation
Apply authorization and public-ride filters before returning results; do not expose private live coordinates. Use parameterized SQL and bounded result sets. Run real PostGIS integration tests and `qa-engineer` checks.

## Done
Matching finds along-route journeys, rejects reverse trips, handles ambiguous routes deliberately, and has measured index-backed performance.
