# EngiWell Trajectory v0.2.1 — standalone development build (Render hotfix)

This is a substantial implementation of the attached **Complete v1.0 Development Prompt, Rev1**, on the v0.1.2 baseline. It is **not a v1.0-complete or production/operationally accepted release**. Read `RELEASE-v0.2.1.md`, `RELEASE-v0.2.0.md`, `docs/V020-TRACEABILITY.md` and `docs/V020-DEPLOYMENT.md` before deploying. Earlier release notes and design docs are historical; the v0.2.0 documentation and v0.2.1 hotfix notes supersede them. The v0.2.1 release notes take precedence for current build commands and test results.

## Main changes

- New plan-owned engineering design workspace: coordinate frame, offshore reference elevations, north reference, targets, independent/scoped limits, formations, casing shoes and hole sections, manual sections and bounded J/S/horizontal/3D template searches.
- Strict minimum-curvature calculation, arc interpolation, thin-layer boundary intersections, independent build/drop/turn limits, MD/TVD inspection and geometric offset screening.
- Standalone CSV/paste and restricted values-only XLSX planned/offset survey imports, worksheet selection, original source preserved in revision design basis, CSV/XLSX/JSON and PDF export.
- Server-authoritative candidate generation and revision save; immutable design/result snapshots, content hashes, transactional save, optional approval of saved validated draft, historical exports.
- Hardened identity, entitlement and tenant checks; fail-closed WellLens and advanced legacy endpoints; no WellLens changes. New signups are disabled by default for staging safety.
- Version-controlled migrations, including a baseline for v0.1.2 deployments originally initialised by `prisma db push`.

## Setup and staging (Node 22–24; npm 10+)

Set the variables in `.env.example` on a **separate Trajectory database**. Never point either database connection string at WellLens. Copy the file to `.env` locally, not into Git.

```sh
npm ci --include=dev
npx prisma generate
npm run check
```

The v0.2.1 hotfix includes an npm-generated lockfile and has passed the dependency-aware typecheck, planning/session tests and Next.js production build. PostgreSQL migration rehearsal, browser/authentication acceptance, security remediation, Chromium/PDF and independent engineering review remain outstanding. See `RELEASE-v0.2.1.md`. The local regression tests do not replace those gates.

For a **fresh empty** Trajectory database, after staging validation:

```sh
npx prisma migrate deploy
npm run start
```

For an **existing v0.1.2 db-pushed database**, do NOT run `migrate deploy` before baselining. Follow `docs/V020-DEPLOYMENT.md` exactly; verify schema against the archived baseline and back up first. Never use `db push --accept-data-loss`, `migrate reset` or an automatic destructive migration.

## Render

- Build: `npm ci --include=dev && npx prisma generate && npm run check`
- Pre-deploy: `npx prisma migrate deploy` **only after completing the one-time verified baseline procedure** for existing databases.
- Start: `npm run start`
- Health: `/api/health` (liveness only, not database readiness)

Use `AUTH_MODE=supabase`, the exact external `NEXT_PUBLIC_APP_URL`, the dedicated Supabase credentials, `TRAJECTORY_BETA_MODE=true` for controlled staging and `TRAJECTORY_ENABLE_SIGNUP=false` unless explicitly testing signup. Do not enable legacy integration settings. Configure Supabase email confirmation and the site/redirect URL for your staging domain. See deployment document.

## Test workflow

Open dashboard → project → create draft well plan. Define/confirm the coordinate/datum setup, configure target and explicit global hard DLS rule (editable example templates available), add other rules and geological/casing/hole sections, choose profile or import planned survey. Add offset surveys independently and acknowledge geometric coverage/limitations. Calculate, inspect outcomes and plots, save a revision, export validated draft or optionally approve. For the supplied synthetic fixture, use `fixtures/` and the documentation. Legacy revisions remain in the database but are not treated as server-validated v0.2.0 snapshots.

All calculations are experimental design aids, not operational direction, drilling authority or collision safety certification. No EOU/SF or live operational replan in this version.
