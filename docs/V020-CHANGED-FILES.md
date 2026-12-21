# Changes relative to attached v0.1.2 ZIP

## Added

- `RELEASE-v0.2.0.md`
- `app/api/plans/[planId]/design/route.ts`
- `app/api/plans/[planId]/spreadsheet/route.ts`
- `components/trajectory/PlanningWorkspace.tsx`
- `docs/DEVELOPMENT-PROMPT-REV1.md`
- `docs/ORIGINAL-PRODUCT-PROMPT.md`
- `docs/V020-DEPLOYMENT.md`
- `docs/V020-ENGINEERING.md`
- `docs/V020-TEST-RESULTS.md`
- `docs/V020-TRACEABILITY.md`
- `fixtures/README.md`
- `fixtures/stratigraphy-template.csv`
- `fixtures/synthetic-field-units.xlsx`
- `fixtures/synthetic-offset.csv`
- `fixtures/synthetic-planned.csv`
- `lib/planning/coordinates.ts`
- `lib/planning/defaults.ts`
- `lib/planning/design.ts`
- `lib/planning/engine.ts`
- `lib/planning/snapshot.ts`
- `lib/planning/spreadsheet.ts`
- `prisma/baseline-v0.1.2.prisma`
- `prisma/migrations/202612180001_v012_baseline/migration.sql`
- `prisma/migrations/202612180002_v020_foundation/migration.sql`
- `prisma/migrations/migration_lock.toml`
- `scripts/planning-self-test.cjs`
- `scripts/verify-baseline.sh`
- `docs/V020-CHANGED-FILES.md`

## Modified

- `.env.example`
- `README.md`
- `app/api/auth/register/route.ts`
- `app/api/exports/geojson/route.ts`
- `app/api/health/route.ts`
- `app/api/imports/survey/route.ts`
- `app/api/integration/welllens/publish/route.ts`
- `app/api/integration/welllens/wells/route.ts`
- `app/api/manual-trajectory/route.ts`
- `app/api/plans/[planId]/offsets/route.ts`
- `app/api/plans/[planId]/revisions/route.ts`
- `app/api/plans/route.ts`
- `app/api/projects/[projectId]/formations/route.ts`
- `app/api/projects/[projectId]/spatial/route.ts`
- `app/api/replan/route.ts`
- `app/api/reports/plan/route.ts`
- `app/api/scenarios/route.ts`
- `app/api/sensitivity/route.ts`
- `app/api/sidetracks/route.ts`
- `app/api/solver/route.ts`
- `app/api/uncertainty/route.ts`
- `app/plans/[planId]/page.tsx`
- `components/trajectory/ProjectClient.tsx`
- `components/trajectory/TrajectoryPlots.tsx`
- `lib/auth/access.ts`
- `lib/auth/session.ts`
- `lib/config/env.ts`
- `lib/engineering/csv.ts`
- `lib/engineering/manual-sections.ts`
- `lib/engineering/minimum-curvature.ts`
- `lib/engineering/types.ts`
- `lib/integration/welllens.ts`
- `package.json`
- `prisma/schema.prisma`
- `prisma/seed.ts`
- `proxy.ts`
- `render.yaml`

## Removed

None.

