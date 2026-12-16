# Trajectory v0.1.1 — recommended session refresh patch

Copy the three code files into the existing Trajectory repository, keeping paths:
- replace `lib/supabase/server.ts`
- add `proxy.ts` alongside `package.json` and `app/`
- replace `next.config.mjs` (removes standalone output for `next start`)

No database migration or new environment variable is required. Keep AUTH_MODE=supabase.
Keep your existing Render build and start commands. Do not run a database reset.
This patch preserves route-handler login/register/logout and existing authorization checks.
No changes to dependency versions, engineering code, WellLens or database schema.

Validation: source inspection and TypeScript syntax transpilation only; full dependency-based typecheck, Next build, and deployed authentication tests remain outstanding. Test in staging: login, navigate dashboard/project/plan, expire access token while retaining refresh token, reload, confirm refreshed cookies and successful protected API calls, sign out, verify unauthenticated requests cannot access protected data. Use browser dev tools with sensitive values redacted. Confirm no cookie-write exceptions in Render logs. Keep WellLens bridge disabled until tenant authorization is hardened; use test data only pending broader validation.
