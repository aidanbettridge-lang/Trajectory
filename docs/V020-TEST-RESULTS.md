# v0.2.0 test record

Local checks performed during preparation of this development build:

- `NODE_PATH="$(npm root -g)" node scripts/planning-self-test.cjs`: PASS, all 13 regression groups. Tests cover analytical quarter-circle geometry; malformed/decreasing/duplicate/antiparallel surveys and missing tie-on; north and offshore datum signs; CSV mapping, field units and azimuth wrap; thin formations and multiple TVD roots; independent rates; off-midpoint casing and linked holes; snapshot integrity; J, S and horizontal profiles; aligned geometric clearance; locked 3D template; restricted XLSX round-trip and tampered ZIP rejection.
- `NODE_PATH="$(npm root -g)" node scripts/session-refresh-self-test.cjs`: PASS, simulated cookie-store and proxy behavior. Not a live Supabase authentication test.
- Global TypeScript compiler, strict/noEmit, dependency-free planning and core engineering modules: PASS.
- All 72 TS/TSX files: syntax transpilation check passed. Not a dependency-aware whole-project typecheck.
- XLSX interoperability: synthetic workbook created by openpyxl read by restricted parser; generated workbook read by openpyxl.

Not run: npm dependency installation (registry DNS EAI_AGAIN), full dependency-aware TypeScript check, Next.js build, npm audit, independent engineering reference suite, live authentication/tenant adversarial tests, PostgreSQL migration rehearsal, browser end-to-end tests, Chromium/PDF rendering or production deployment. No actual npm lockfile generated. The original legacy tests were not part of the new release gate. No live database or repository was modified.

See V020-TRACEABILITY.md and V020-DEPLOYMENT.md before any staging deployment. These limited tests do not establish suitability for commercial or operational engineering use.
