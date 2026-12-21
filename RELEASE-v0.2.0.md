# v0.2.0 — engineering foundation development build

Based on v0.1.2 and the attached Rev1 prompt. Full source package, not patch. New planning engine and UI are substantially implemented but not the full v1.0 specification or commercially validated product. See traceability document for precise gaps.

## Breaking changes and decisions
- Standalone only. All WellLens routes and outbound calls disabled; advanced uncertainty, replan, sidetrack, sensitivity, spatial and legacy write routes fail closed. No WellLens changes. No secondary service required.
- New workspace replaces legacy UI. Existing database content retained; legacy revision reports limited to raw JSON until reference and design are revalidated. Existing well coordinates remain unverified, newly created wells may have null coordinates until a verified plan-owned reference is defined.
- New `TRAJECTORY_ENABLE_SIGNUP` defaults false for controlled staging. `AUTH_MODE` now defaults supabase and production demo prohibited. Existing linked identities continue, unlinked email-only identities need manual review. Exact public `NEXT_PUBLIC_APP_URL` required for mutation CSRF check.
- Removed `xlsx` dependency; implemented restricted OOXML reader/writer. No new npm dependencies. Dependencies not fully audited or installed here; no real lockfile generated.
- Schema migrations now required. Existing db-pushed deployments need manual baseline reconciliation before migration deploy. Do not use destructive reset or automatic db push. See `docs/V020-DEPLOYMENT.md`.
- Approval optional, validated draft reports supported. Server recalculates result and persists immutable revision, checks hash and base revision. This validates implemented rules only; independent engineering review required.

## Verification summary
13 local planning regression groups PASS, existing cookie refresh mock test PASS, strict new core TypeScript PASS, actual XLSX read/write compatibility via openpyxl PASS. Full Next.js build, Prisma schema generation/real database migration, live Supabase auth, browser, PDF and independent security/engineering validation NOT RUN. npm access failed EAI_AGAIN. Baseline SQL reconstructed from original schema; compare with Prisma CLI and rehearse both fresh and db-pushed upgrades before use.
