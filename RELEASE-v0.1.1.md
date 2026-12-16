# EngiWell Trajectory v0.1.1

## Render build fix

This patch fixes the TypeScript build failure observed during the first Render deployment of v0.1.0.

### Changes

- Fixed `scanOffsets()` result typing and a real object-key collision where the closest-approach station was overwriting the offset-well metadata.
- Added an explicit `OffsetScanResult` shape with `offsetSurvey` for the selected offset well.
- Updated revision persistence to use `offsetSurvey.id` and `offsetSurvey.name`.
- Removed the unnecessary server-side `ws` import and Supabase Realtime transport override.
- Removed the unused `ws` dependency, eliminating the missing `@types/ws` TypeScript error.

### Render commands

Build:

```bash
npm install && npx prisma generate && npm run build
```

Start:

```bash
npm run start
```

No database migration is required for this patch.
