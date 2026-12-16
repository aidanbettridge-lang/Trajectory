# Implementation Status — v0.1.0

This package is an implementation baseline for the standalone SaaS product, not a claim that every v1.0–v1.4 capability has completed operational acceptance testing.

| Capability | Status | Notes |
|---|---|---|
| Separate SaaS/application/database | Implemented | No direct WellLens DB dependency. |
| Shared EngiWell Auth option | Implemented | Same Supabase Auth tenant can be configured; app data remains separate. |
| Organisation access/entitlement model | Implemented | Server-side helpers enforce org ownership. |
| Minimum-curvature calculations | Implemented + self-tested | Deterministic TypeScript engine. |
| Targets + J-profile solver | Implemented | KOP/build-rate search, target/formation constraints, ranked candidates. |
| Waypoints + manual sections | Implemented | Editable hard/soft waypoints and deterministic manual vertical/hold/build/drop/turn/build-turn sections are available in the planning workspace and persist with revisions. |
| Formation constraints | Implemented | Horizontal and planar dipping formation rules are evaluated by the engine; advanced 3D surface-grid import remains future scope. |
| Casing constraints | Implemented | Casing shoe windows, max inclination and max DLS are editable and persisted. Minimum-tangent enforcement remains a release-gate item. |
| Survey CSV/XLSX import | Implemented | Header aliases and validation. |
| 2D/plan/3D/engineering plots | Implemented | 3D is local Web canvas; can be upgraded to Three.js after dependency install. |
| Geometric closest approach | Implemented + self-tested | Continuous 3D segment-to-segment screening. |
| PDF/XLSX report endpoints | Implemented | Includes survey, targets, constraints, formation intersections, casing, anti-collision, assumptions and scenarios. Puppeteer/XLSX dependencies require production install. |
| ISCWSA EOU interface | Implemented | External FastAPI/welleng service; requires controlled validation before commercial use. |
| SF clearance/ladder plot | Implemented | Depends on uncertainty service and valid survey/error-model metadata. |
| Legacy-well quality classes | Implemented | A-D style quality metadata/snapshot support. |
| WellLens legacy well bridge | Implemented as separate patch | Does not access WellLens DB directly from Trajectory. |
| Fault/exclusion/boundary geometry | Implemented domain utilities/data model | UI import/storage present; advanced 3D fault editing is future UX work. |
| GeoJSON/KML | Implemented | Import/context and export utilities. |
| Basemap | Integration-ready | No map-provider key is invented. Configure MapLibre/Mapbox/other provider for production tiles. |
| Actual vs plan | Implemented | Import/compare workflow. |
| Projection ahead | Implemented | Hold/trend helper. |
| Replan from current | Implemented | Workspace action preserves the drilled actual prefix and generates/evaluates deterministic correction candidates from the selected/current survey tie-in. |
| Sidetracks | Implemented API/data model | Parent-child wellbore model. |
| Multi-solution optimisation | Implemented | Up to 20 feasible ranked candidates. |
| Scenario comparison | Implemented | Candidate comparison and scenario API. |
| Sensitivity analysis | Implemented | API and quick UI action. |
| Directional complexity | Implemented | Transparent heuristic, not an industry standard. |
| Full npm/Next production build in this execution environment | Not executable here | npm dependencies were not cached/available. Run `npm install && npm run check` in CI/deployment. |
| Formal engineering acceptance / independent verification | Required | Especially CRS transformations, EOU and company anti-collision rules. |

## Commercial-release gates

Before allowing operational reliance on the SaaS, complete at minimum:

1. generate/review the initial Prisma migration and apply it to a dedicated staging Trajectory database;
2. run `npm run check` in CI after dependency installation;
3. validate CRS transformations against authoritative survey-control examples;
4. validate the uncertainty service against accepted ISCWSA diagnostics and pin the accepted model/toolcode set;
5. define and approve organisation/company anti-collision thresholds;
6. add end-to-end auth/organisation-isolation tests;
7. add production rate limiting, observability and backups;
8. perform independent well-engineering verification using representative plans and offset datasets.
