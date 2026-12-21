# EngiWell Trajectory v0.2.1 — Render build hotfix (21 December 2026)

Base: the complete v0.2.0 source archive supplied in this conversation, not a live Git checkout. This is a **development/staging hotfix**, not an engineering feature release or commercial acceptance.

## Changes

- `components/trajectory/PlanningWorkspace.tsx`: import the existing `Datum` type and explicitly instantiate `ListEditor<Datum>` for the vertical-reference list. The generic previously inferred only the required properties from the default row, excluding optional `epoch` and `quality`. The four TS2339/TS2353 errors in the Render log are fixed. Apply explicit types to the other seven generic lists as well. No datum semantics, stored shape or validation rules have changed.
- `app/dashboard/page.tsx`, `app/projects/[projectId]/page.tsx`, `app/plans/[planId]/page.tsx`: explicitly mark authenticated routes as dynamic to prevent build-time prerendering of tenant-scoped data. Server auth and entitlement checks are unchanged.
- `package.json`, `package-lock.json`: bump app to 0.2.1 and include a real npm-generated lockfile for repeatable installs. No engineering engine version changes: existing 0.2.0-dev.1 snapshot identifiers remain valid.
- `app/api/health/route.ts`: reports version 0.2.1.
- `render.yaml`, `README.md`, `docs/V020-DEPLOYMENT.md`: use locked clean install and retain safe migration guidance. The blueprint does not automatically enable pre-deploy migrations while the existing database baseline status is unknown. Enable manually after verification.

## Render

Update your Trajectory repository (the ver-0.02 branch if still using it). Copy the **contents** of the archive's `engiwell-trajectory-saas/` folder into the existing repository root. Commit the lockfile.

Build command:

```bash
npm ci --include=dev && npx prisma generate && npm run check
```

Start command:

```bash
npm run start
```

Health check path: `/api/health`.

Redeploy from the updated commit (clear build cache for the first locked build). Keep the existing dedicated Trajectory Supabase configuration; no new environment variables are introduced. Do not use `prisma db push` in the build command. After backup, schema/history verification and staging migration rehearsal, enable `npx prisma migrate deploy` as a separate pre-deploy step or run it from a trusted admin environment. Follow `docs/V020-DEPLOYMENT.md`. A previous db-pushed installation must be reconciled/baselined first; do not mark migrations as applied on an unverified DB. If your previous database already reflects some v0.2.0 changes, stop and reconcile the actual state before recording migration history.

## Verification

Node 24.24.0 / Next.js 16.4.6 / Prisma 5.22.0 / TS 5.6.3. Tested using actual installed dependencies.

- npm install, real lockfile generated, and npm ci --include=dev: passed. Puppeteer Chromium download was skipped in the local verification only.
- Prisma client generation: passed.
- Strict full project typecheck: passed.
- Planning self-tests: all 13 regression groups passed.
- Session-refresh simulation: passed.
- Next.js optimized production build: passed, including TypeScript, static generation and route finalization. No real Supabase/database secrets were needed to build. The three protected pages were listed as dynamic.
- Local runtime smoke test: Next.js started with explicit loopback host; /api/health returned 0.2.1. (The sandbox restricts network-interface enumeration; Render uses normal bind.)
- Prisma CLI generated the v0.1.2 baseline SQL from the archived data model: normalized statements matched all 96 supplied statements (excluding BEGIN/COMMIT). Not a live database migration test.
- Runtime npm audit returned 10 high-severity dependency findings (including Puppeteer and Zod dependency chains). These are **not fixed by this hotfix**; review and remediate separately, then regression test. Do not use force-upgrade as a deployment fix.

No live Render deployment, database schema change, Supabase Authentication, tenant isolation, Chromium/PDF rendering, or operational engineering validation was performed. The prior v0.2.0 traceability gaps still apply. Do not use this build for operational decision-making or production customer engineering data.
