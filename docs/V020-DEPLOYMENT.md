# v0.2.0 deployment and database migration runbook

For v0.2.1, read the hotfix release notes in the repository root first. The locked build command and new test results supersede the original build guidance below. The database migration and staging requirements are unchanged.

## Before deployment (mandatory)

1. Use a separate staging Render service and a backed-up clone of the **Trajectory** Supabase project. Do not connect to WellLens. Confirm the project reference in BOTH database URLs; URL-encode password characters as required.
2. Preserve v0.1.2 Git commit, database backup and restore procedure. Export row counts and representative existing user/project/well/revision records before and after migration.
3. Disable Supabase Data API for this Prisma-only database, and verify anon/authenticated clients cannot access the application tables. Retain Supabase Auth. Runtime DB credentials must be server-only and permitted to access the tables under the migration's RLS posture. Prefer a dedicated role after testing; do not expose the postgres password to the browser. Do not change Supabase Auth schemas.
4. For v0.2.1, use the supplied real npm lockfile: run `npm ci --include=dev`, `npx prisma generate`, `npm run check`, `npm audit --omit=dev` and a full `npm audit`. Review advisories. Do not use `npm audit fix --force` blindly. The hotfix passed a dependency-aware build locally, but the remaining security and staging checks are still required.
5. Keep staging restricted to trusted test users and test data. Application registration defaults off; disable anonymous signups in Supabase too until intentionally testing. `TRAJECTORY_ENABLE_SIGNUP=true` permits new app workspace creation from verified Supabase identities; switch off again after test. User identity previously linked by Supabase ID remains valid; a pre-existing email-only application record requires explicit administrator reconciliation and is never automatically claimed. Existing trial records without endsAt are denied access until reviewed by administrator.

## A. Existing db-pushed v0.1.2 database

This is the likely case for the existing service. Do not use the new pre-deploy command yet. Run from the new application source with the staging database credentials:

```bash
npx prisma migrate status
bash scripts/verify-baseline.sh
```

`verify-baseline.sh` performs a read-only diff using the unchanged archived v0.1.2 Prisma schema and Prisma 5.22 CLI. Proceed only if schema matches (exit code 0 / no differences) and the migration history confirms the baseline has never been registered. Additional application schema differences or an existing history require manual reconciliation; do not mark applied based on a table count alone. As an extra check, generate Prisma's own baseline SQL with `npx prisma migrate diff --from-empty --to-schema-datamodel prisma/baseline-v0.1.2.prisma --script` and compare against the reconstructed SQL. The supplied baseline was originally generated from model definitions; in v0.2.1 an actual Prisma 5.22.0 CLI diff from an empty schema matched its 96 SQL statements after normalizing whitespace/comments and excluding BEGIN/COMMIT. This is not a live schema comparison or migration rehearsal. Rehearse it on an empty staging database too. If they differ materially, stop and correct the baseline before applying or resolving.

Once verified and backed up:

```bash
npx prisma migrate resolve --applied 202612180001_v012_baseline
npx prisma migrate deploy
npx prisma migrate status
```

Never execute the baseline CREATE statements against existing tables. The incremental migration only removes the zero defaults/not-null restriction from the three Well surface fields, disables legacy WellLens mappings and applies RLS/revokes Data API roles on app tables. Old numeric values are preserved, including zero; they are **unverified** until a new reference snapshot is confirmed. Existing users/projects/plans/revisions are not deleted. Legacy approved labels remain historical only; engineering-report endpoints block old unverified snapshots.

## B. Fresh empty database

After verifying the baseline SQL on an empty staging database, run `npx prisma migrate deploy`. Do not mark baseline as applied on a fresh database.

## C. Verify migration

Confirm migration status, row counts, schema shape and role permissions. Confirm that `public."User"` and all 27 app tables exist. Run a Prisma diff against the new schema (RLS and privileges require separate checks). Test `anon` and `authenticated` Data API reads/writes are denied; verify Prisma can create/read a plan with the intended database role. Confirm no unexpected tables or grants changed. For every pre-existing plan, test legacy raw JSON export and create a new revision only after verifying source coordinate basis.

## D. Render configuration

Build: `npm ci --include=dev && npx prisma generate && npm run check` for v0.2.1, using the supplied lockfile.
Pre-deploy: `npx prisma migrate deploy` only after baselining existing DB. If plan lacks pre-deploy Shell, run migrations via a trusted CI/admin connection before switching service commit. Do not put `prisma db push` in the build command.
Start: `npm run start`. Next.js standalone output remains removed. Health: `/api/health` is liveness only.

Required `DATABASE_URL`, `DIRECT_URL`, `AUTH_MODE=supabase`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL` (exact scheme/host used by browser, e.g. `https://trajectory-zn4g.onrender.com` while testing); existing NEXT_PUBLIC_SUPABASE_URL/ANON_KEY equivalents accepted. `TRAJECTORY_BETA_MODE=true`, `TRAJECTORY_ENABLE_SIGNUP=false` default. Exact origin is checked on POST; switching custom domain requires updating URL and Supabase Auth redirects before use. No WellLens or uncertainty secrets needed. Demo mode refused in production. No need to run the uncertainty service.

## E. Staging acceptance / rollback

Test authentication, token expiration, session refresh, logout, invalid CSRF origin, cross-tenant guessed IDs, nested mismatches, revoked membership, entitlement dates, concurrency, role restrictions, stale revisions, CSV/XLSX upload safety, report downloads, and full engineering workflows. Use only synthetic/authorised test data. Test PDF rendering with the installed Chromium executable; if missing, configure a supported Chromium installation, not bypass security warnings. Review the known limitations in the traceability matrix. Do not accept the release solely because Render reports a healthy service.

If migration or app deployment fails, stop and inspect logs. Do not mark failed migrations as successful. Restore staging from the backup if necessary. The schema changes are additive/relax constraints but switching back to v0.1.2 after saving v0.2.0 design snapshots is **not** a supported data rollback; restore the pre-upgrade backup and old commit together if rollback is required. Reassess RLS/permissions on restore. Do not redeploy v0.1.2 publicly with its unsafe bridge/approval paths enabled.
