BEGIN;
-- Preserve every existing coordinate. Old numeric zero is not verified: v0.2.0
-- requires an explicitly confirmed revision-owned reference before calculation.
ALTER TABLE "Well" ALTER COLUMN "surfaceNorth" DROP DEFAULT, ALTER COLUMN "surfaceNorth" DROP NOT NULL,
 ALTER COLUMN "surfaceEast" DROP DEFAULT, ALTER COLUMN "surfaceEast" DROP NOT NULL,
 ALTER COLUMN "surfaceTvd" DROP DEFAULT, ALTER COLUMN "surfaceTvd" DROP NOT NULL;
-- Disable legacy cross-product mappings without deleting provenance.
UPDATE "ExternalOrganisationLink" SET "enabled" = false WHERE "provider" = 'welllens';
-- Defence in depth for dedicated Supabase: Data API roles must not directly access app tables.
-- Prisma must use a trusted server-only database role with adequate privileges.
DO $$ DECLARE t text; r text; BEGIN
 FOREACH t IN ARRAY ARRAY['Organisation','User','Membership','ProductEntitlement','Project','Well','Wellbore','TrajectoryPlan','PlanRevision','SurveyDataset','Target','Waypoint','TrajectorySection','EngineeringConstraint','Formation','CasingPoint','SurveyProgrammeInterval','Fault','SpatialFeature','OffsetLink','AntiCollisionResult','ActualSurvey','Scenario','SensitivityRun','Assumption','ExternalOrganisationLink','AuditEvent'] LOOP
   EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
   EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC',t);
   FOREACH r IN ARRAY ARRAY['anon','authenticated'] LOOP
     IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname=r) THEN EXECUTE format('REVOKE ALL ON TABLE public.%I FROM %I',t,r); END IF;
   END LOOP;
 END LOOP;
END $$;

COMMIT;
