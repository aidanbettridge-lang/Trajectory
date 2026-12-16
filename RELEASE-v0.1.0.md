# EngiWell Trajectory SaaS v0.1.0 — Implementation Baseline

This release is a **standalone SaaS product line**. It is not embedded inside WellLens and does not read the WellLens database directly.

## Included

- Separate Next.js/Prisma/PostgreSQL application architecture and product entitlement model.
- Optional shared Supabase Auth tenant for EngiWell identity/SSO while retaining a separate Trajectory application database.
- Deterministic minimum-curvature trajectory calculations.
- Manual sections plus constraint-driven J-profile candidate generation and ranking.
- Targets, hard/soft waypoints, Inc/Az/DLS/build constraints, formation rules and casing shoe windows.
- Continuous 3D geometric closest-approach screening against imported/linked offsets.
- Standalone WellLens server-to-server bridge patch for legacy-well selection and explicit approved-plan publishing.
- ISCWSA uncertainty/clearance service boundary backed by pinned `welleng`, deliberately separated from the core app and requiring acceptance testing before operational reliance.
- Fault/boundary/exclusion geometry domain functions, GeoJSON/KML exchange, local spatial context view and provider-ready map architecture.
- Actual-vs-plan, projection ahead, replan-from-current-survey and sidetrack model/workflows.
- Multi-solution ranking, scenario comparison, sensitivity analysis and transparent directional-complexity heuristic.
- Revision control, audit events, assumption register, XLSX/PDF engineering reports and calculation provenance fields.

## Deliberate production gates

This package is an engineering implementation baseline, not a certification statement. Before commercial operational reliance, complete the release gates in `docs/IMPLEMENTATION-STATUS.md`, especially initial database migration review, full CI build, CRS verification, EOU/anti-collision acceptance testing, end-to-end organisation isolation tests and independent engineering verification.

## Deployment boundary

Deploy the contents of this repository as **EngiWell Trajectory** with its own database and service URL. Apply the separate `WellLens-Trajectory-Bridge` patch to WellLens only when cross-product integration is required.
