# EngiWell Trajectory SaaS v0.1.2 — session-refresh build fix

**Full standalone source package**, based on the previously supplied v0.1.1 Render Build Fix and Session Refresh Patch. This is not a patch-only archive. No WellLens code is included or changed.

## Resolved in source

- `lib/supabase/server.ts`: explicitly type the `setAll` cookie callback with `{ name: string; value: string; options: CookieOptions }[]`, using `CookieOptions` exported by `@supabase/ssr`. Retain the read-only Server Component handling, and propagate unrelated errors.
- `proxy.ts`: add the Next.js 16 request-level refresh handler from the earlier patch, with the same explicit cookie callback typing. Forward refreshed cookies to the request and response, preserve cookie options and previous writes, and retain verified `auth.getUser()` plus the existing downstream access checks. Auth routes and health checks are excluded from refresh.
- `next.config.mjs`: remove `output: "standalone"` so the existing `next start` deployment is consistent.
- `package.json`: release version 0.1.2, add `test:session` to the check suite. No dependency changes and no relaxation of strict TypeScript checks.
- `scripts/session-refresh-self-test.cjs`: isolated regression tests against actual source with mocked Next.js and Supabase adapters.
- `README.md`: updated deployment guidance.

The earlier closest-approach offset metadata fix and removal of the unused `ws` import/dependency remain present. `prisma/schema.prisma` is unchanged from v0.1.1.

## Render upgrade

1. Extract the complete `engiwell-trajectory-saas/` directory. Copy its contents to the existing repository root (where `package.json` lives), including the new root `proxy.ts`. Preserve existing Render settings, environment variables, Git history and any separately managed lockfile. Do not copy placeholder `.env.example` values into production.
2. Commit and push to the branch deployed on Render (the supplied log identifies `ver-0.01`). Confirm the new build log reports version 0.1.2.
3. For the existing Trajectory database, if its schema has already been initialised, use:

   Build: `npm install && npx prisma generate && npm run build`

   Start: `npm run start`

   Health check: `/api/health`

   Optional stricter build check: `npm install && npx prisma generate && npm run test:session && npm run build`

4. No additional environment variables or database migrations are required by this update. Ensure `AUTH_MODE=supabase` and both database URLs point to the dedicated Trajectory database. The previous package did not ship an initial Prisma migration; that is still a separate release-engineering task. Only for a genuinely empty dedicated beta database, initialise once using `npx prisma db push`, after confirming the database and reviewing API exposure. Do not add `--accept-data-loss` or run against WellLens. Do not add `db push` to routine builds.
5. Deploy, then test with a fresh private browser session. Verify login, dashboard, project/plan navigation, refresh after access-token expiration, logout, and rejection of unauthenticated access. Confirm no TS7006 errors, cookie-write exceptions or standalone warning in Render logs. A fresh login alone does not validate refresh.

## Validation in the packaging environment

- Actual changed source files passed isolated strict TypeScript checks against locally declared SDK/framework contracts. Those declarations were used outside the package and are not a substitute for installed library types.
- The included simulated session regression test passed: writable/read-only cookie stores, propagation of unrelated errors, request/response cookie rotation, deletion, cache-control, health/auth bypass, and demo-mode bypass.
- Next.js configuration syntax check passed.
- npm registry DNS resolution failed (`EAI_AGAIN`), so the complete dependency install, actual Next.js production typecheck/build, and live Supabase authentication tests could not be performed here. Render must complete those checks. The earlier build log reported 15 dependency audit findings; this release does not resolve or assess them. Do not use `npm audit fix --force` without review.

## Scope and remaining gates

This release addresses the reported compiler errors and earlier session-refresh defect; it is not a production security or engineering certification. Keep the beta restricted to test data, leave the WellLens bridge disabled until tenant mapping is hardened, and complete access-control, dependency, schema migration and independent engineering validation before commercial/operational use. No billing, trajectory calculation, uncertainty-service or database schema changes were made in v0.1.2.
