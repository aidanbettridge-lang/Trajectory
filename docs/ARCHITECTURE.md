# Architecture — EngiWell Trajectory

## Product isolation

EngiWell Trajectory is intentionally isolated from WellLens at the application and persistence layers.

- Separate Next.js application.
- Separate PostgreSQL/Supabase database.
- Separate product entitlement records.
- Separate deployment/environment variables.
- Separate version/release lifecycle.
- Optional common Supabase Auth tenant for shared identity only.
- WellLens interoperability only through an authenticated server-to-server bridge.

This avoids coupling trajectory releases to WellLens migrations and prevents a trajectory calculation defect or schema migration from directly mutating the WellLens production database.

## Domain model

The primary hierarchy is:

`Organisation -> Project -> Well -> Wellbore -> TrajectoryPlan -> PlanRevision`

A revision owns or references targets, waypoints, sections, engineering constraints, casing points, survey programme intervals and anti-collision results. Survey stations are stored in `SurveyDataset` so plans and actual surveys can share a consistent data representation.

Project-scoped data includes formations, faults and spatial features.

`ExternalOrganisationLink` stores the explicit mapping between a Trajectory organisation and another EngiWell product such as WellLens.

## Calculation boundary

The TypeScript domain library under `lib/engineering` owns deterministic calculations that do not require an external scientific runtime:

- minimum curvature;
- DLS/build/turn;
- trajectory interpolation;
- J-profile solution generation;
- formation intersection/exposure;
- constraint evaluation;
- continuous line-segment closest approach;
- scenario ranking;
- directional-complexity score;
- spatial geometry checks;
- operational plan/actual projections.

Survey uncertainty is behind a service boundary under `services/uncertainty`. The Next.js application does not substitute a simplified uncertainty formula if that service is unavailable.

## Security boundary

All application reads/writes use the Trajectory session's organisation ID. API access helpers enforce organisation ownership before project/plan records are returned or changed.

WellLens integration uses a server secret plus explicit external organisation ID. Browser code never receives the integration secret.

For production, add infrastructure-level rate limiting and audit monitoring to bridge and uncertainty endpoints.
