BEGIN;
-- Baseline SQL reconstructed from the unchanged v0.1.2 Prisma schema.
-- Verify with Prisma migrate diff on staging before use.

CREATE TABLE "Organisation" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Organisation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "supabaseUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Membership" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'engineer',
    "status" TEXT NOT NULL DEFAULT 'active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Membership_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ProductEntitlement" (
    "id" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "product" TEXT NOT NULL DEFAULT 'trajectory',
    "status" TEXT NOT NULL DEFAULT 'beta',
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "source" TEXT NOT NULL DEFAULT 'beta',
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ProductEntitlement_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "fieldName" TEXT,
    "description" TEXT,
    "crsEpsg" INTEGER,
    "crsName" TEXT,
    "datum" TEXT,
    "verticalDatum" TEXT,
    "units" TEXT NOT NULL DEFAULT 'metric',
    "gridConvergence" DOUBLE PRECISION,
    "declination" DOUBLE PRECISION,
    "surfaceElevation" DOUBLE PRECISION,
    "kbElevation" DOUBLE PRECISION,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Well" (
    "id" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'planned',
    "surfaceNorth" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "surfaceEast" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "surfaceTvd" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "externalSource" TEXT,
    "externalWellId" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Well_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Wellbore" (
    "id" TEXT NOT NULL,
    "wellId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'planned',
    "parentId" TEXT,
    "kickoffMd" DOUBLE PRECISION,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Wellbore_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TrajectoryPlan" (
    "id" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "wellId" TEXT NOT NULL,
    "wellboreId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "activeRevision" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "TrajectoryPlan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PlanRevision" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "revision" INTEGER NOT NULL,
    "label" TEXT NOT NULL DEFAULT 'Rev 0',
    "status" TEXT NOT NULL DEFAULT 'draft',
    "reason" TEXT,
    "sourceRevisionId" TEXT,
    "calculationEngine" TEXT NOT NULL DEFAULT 'engiwell-trajectory-core',
    "calculationVersion" TEXT NOT NULL DEFAULT '0.1.0',
    "surveyDatasetId" TEXT,
    "designSummary" JSONB,
    "validationSummary" JSONB,
    "optimisationSummary" JSONB,
    "approvedAt" TIMESTAMP(3),
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PlanRevision_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SurveyDataset" (
    "id" TEXT NOT NULL,
    "wellboreId" TEXT,
    "name" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'plan',
    "source" TEXT NOT NULL DEFAULT 'engiwell',
    "stations" JSONB NOT NULL,
    "stationCount" INTEGER NOT NULL DEFAULT 0,
    "units" TEXT NOT NULL DEFAULT 'metric',
    "errorModel" TEXT,
    "errorModelRevision" TEXT,
    "sourceMetadata" JSONB,
    "qualityClass" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "SurveyDataset_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Target" (
    "id" TEXT NOT NULL,
    "revisionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'point',
    "geometry" JSONB NOT NULL,
    "tolerance" JSONB,
    "entryConstraints" JSONB,
    "priority" INTEGER NOT NULL DEFAULT 100,
    "isHard" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Target_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Waypoint" (
    "id" TEXT NOT NULL,
    "revisionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "north" DOUBLE PRECISION NOT NULL,
    "east" DOUBLE PRECISION NOT NULL,
    "tvd" DOUBLE PRECISION NOT NULL,
    "tolerance" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "incMin" DOUBLE PRECISION,
    "incMax" DOUBLE PRECISION,
    "aziMin" DOUBLE PRECISION,
    "aziMax" DOUBLE PRECISION,
    "isHard" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Waypoint_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TrajectorySection" (
    "id" TEXT NOT NULL,
    "revisionId" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "locked" BOOLEAN NOT NULL DEFAULT false,
    "parameters" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "TrajectorySection_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "EngineeringConstraint" (
    "id" TEXT NOT NULL,
    "revisionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "scope" JSONB NOT NULL,
    "rule" JSONB NOT NULL,
    "isHard" BOOLEAN NOT NULL DEFAULT true,
    "priority" INTEGER NOT NULL DEFAULT 100,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "EngineeringConstraint_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Formation" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'horizontal',
    "geometry" JSONB NOT NULL,
    "colour" TEXT,
    "properties" JSONB,
    "constraints" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Formation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CasingPoint" (
    "id" TEXT NOT NULL,
    "revisionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sizeLabel" TEXT,
    "exactTvd" DOUBLE PRECISION,
    "minTvd" DOUBLE PRECISION,
    "maxTvd" DOUBLE PRECISION,
    "constraints" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CasingPoint_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SurveyProgrammeInterval" (
    "id" TEXT NOT NULL,
    "revisionId" TEXT NOT NULL,
    "mdFrom" DOUBLE PRECISION NOT NULL,
    "mdTo" DOUBLE PRECISION NOT NULL,
    "toolName" TEXT NOT NULL,
    "errorModel" TEXT NOT NULL,
    "modelRevision" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "SurveyProgrammeInterval_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Fault" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "geometry" JSONB NOT NULL,
    "constraints" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Fault_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SpatialFeature" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "geometry" JSONB NOT NULL,
    "buffer" DOUBLE PRECISION,
    "rule" JSONB,
    "source" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "SpatialFeature_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OffsetLink" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "subjectWellId" TEXT NOT NULL,
    "offsetWellId" TEXT,
    "externalSource" TEXT,
    "externalWellId" TEXT,
    "externalSurveyId" TEXT,
    "surveySnapshot" JSONB,
    "dataQuality" TEXT NOT NULL DEFAULT 'B',
    "uncertaintySettings" JSONB,
    "included" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "OffsetLink_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AntiCollisionResult" (
    "id" TEXT NOT NULL,
    "revisionId" TEXT NOT NULL,
    "offsetKey" TEXT NOT NULL,
    "offsetName" TEXT NOT NULL,
    "subjectMd" DOUBLE PRECISION NOT NULL,
    "offsetMd" DOUBLE PRECISION NOT NULL,
    "centreDistance" DOUBLE PRECISION NOT NULL,
    "horizontalSeparation" DOUBLE PRECISION,
    "verticalSeparation" DOUBLE PRECISION,
    "separationFactor" DOUBLE PRECISION,
    "orientedSeparationFactor" DOUBLE PRECISION,
    "minimumAllowable" DOUBLE PRECISION,
    "status" TEXT NOT NULL DEFAULT 'screening',
    "method" TEXT NOT NULL DEFAULT 'geometric',
    "calculationMetadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AntiCollisionResult_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ActualSurvey" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "datasetId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "metadata" JSONB,
    CONSTRAINT "ActualSurvey_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Scenario" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sourceRevisionId" TEXT,
    "inputOverrides" JSONB NOT NULL,
    "resultSummary" JSONB,
    "survey" JSONB,
    "score" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Scenario_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SensitivityRun" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "variables" JSONB NOT NULL,
    "results" JSONB,
    "status" TEXT NOT NULL DEFAULT 'complete',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SensitivityRun_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Assumption" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "source" TEXT,
    "impact" TEXT,
    "status" TEXT NOT NULL DEFAULT 'open',
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Assumption_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ExternalOrganisationLink" (
    "id" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "provider" TEXT NOT NULL DEFAULT 'welllens',
    "externalOrganisationId" TEXT NOT NULL,
    "displayName" TEXT,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ExternalOrganisationLink_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AuditEvent" (
    "id" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "details" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Organisation_slug_key" ON "Organisation"("slug");

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

CREATE UNIQUE INDEX "User_supabaseUserId_key" ON "User"("supabaseUserId");

CREATE UNIQUE INDEX "Membership_userId_orgId_key" ON "Membership"("userId", "orgId");

CREATE INDEX "Membership_orgId_status_idx" ON "Membership"("orgId", "status");

CREATE UNIQUE INDEX "ProductEntitlement_orgId_product_key" ON "ProductEntitlement"("orgId", "product");

CREATE INDEX "Project_orgId_updatedAt_idx" ON "Project"("orgId", "updatedAt");

CREATE INDEX "Well_orgId_projectId_idx" ON "Well"("orgId", "projectId");

CREATE UNIQUE INDEX "Well_orgId_externalSource_externalWellId_key" ON "Well"("orgId", "externalSource", "externalWellId");

CREATE INDEX "Wellbore_wellId_idx" ON "Wellbore"("wellId");

CREATE INDEX "TrajectoryPlan_orgId_projectId_updatedAt_idx" ON "TrajectoryPlan"("orgId", "projectId", "updatedAt");

CREATE UNIQUE INDEX "PlanRevision_surveyDatasetId_key" ON "PlanRevision"("surveyDatasetId");

CREATE UNIQUE INDEX "PlanRevision_planId_revision_key" ON "PlanRevision"("planId", "revision");

CREATE INDEX "PlanRevision_planId_status_idx" ON "PlanRevision"("planId", "status");

CREATE INDEX "SurveyDataset_wellboreId_kind_idx" ON "SurveyDataset"("wellboreId", "kind");

CREATE INDEX "Target_revisionId_idx" ON "Target"("revisionId");

CREATE INDEX "Waypoint_revisionId_idx" ON "Waypoint"("revisionId");

CREATE UNIQUE INDEX "TrajectorySection_revisionId_orderIndex_key" ON "TrajectorySection"("revisionId", "orderIndex");

CREATE INDEX "EngineeringConstraint_revisionId_category_idx" ON "EngineeringConstraint"("revisionId", "category");

CREATE INDEX "Formation_projectId_idx" ON "Formation"("projectId");

CREATE INDEX "CasingPoint_revisionId_idx" ON "CasingPoint"("revisionId");

CREATE INDEX "SurveyProgrammeInterval_revisionId_mdFrom_idx" ON "SurveyProgrammeInterval"("revisionId", "mdFrom");

CREATE INDEX "Fault_projectId_idx" ON "Fault"("projectId");

CREATE INDEX "SpatialFeature_projectId_category_idx" ON "SpatialFeature"("projectId", "category");

CREATE INDEX "OffsetLink_planId_included_idx" ON "OffsetLink"("planId", "included");

CREATE INDEX "AntiCollisionResult_revisionId_centreDistance_idx" ON "AntiCollisionResult"("revisionId", "centreDistance");

CREATE INDEX "ActualSurvey_planId_importedAt_idx" ON "ActualSurvey"("planId", "importedAt");

CREATE INDEX "Scenario_planId_score_idx" ON "Scenario"("planId", "score");

CREATE INDEX "SensitivityRun_planId_createdAt_idx" ON "SensitivityRun"("planId", "createdAt");

CREATE INDEX "Assumption_planId_status_idx" ON "Assumption"("planId", "status");

CREATE UNIQUE INDEX "ExternalOrganisationLink_orgId_provider_key" ON "ExternalOrganisationLink"("orgId", "provider");

CREATE INDEX "AuditEvent_orgId_createdAt_idx" ON "AuditEvent"("orgId", "createdAt");

ALTER TABLE "Membership" ADD CONSTRAINT "Membership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Membership" ADD CONSTRAINT "Membership_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Organisation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ProductEntitlement" ADD CONSTRAINT "ProductEntitlement_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Organisation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Project" ADD CONSTRAINT "Project_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Organisation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Well" ADD CONSTRAINT "Well_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Organisation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Well" ADD CONSTRAINT "Well_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Wellbore" ADD CONSTRAINT "Wellbore_wellId_fkey" FOREIGN KEY ("wellId") REFERENCES "Well"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Wellbore" ADD CONSTRAINT "Wellbore_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Wellbore"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "TrajectoryPlan" ADD CONSTRAINT "TrajectoryPlan_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Organisation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "TrajectoryPlan" ADD CONSTRAINT "TrajectoryPlan_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "TrajectoryPlan" ADD CONSTRAINT "TrajectoryPlan_wellId_fkey" FOREIGN KEY ("wellId") REFERENCES "Well"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "TrajectoryPlan" ADD CONSTRAINT "TrajectoryPlan_wellboreId_fkey" FOREIGN KEY ("wellboreId") REFERENCES "Wellbore"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PlanRevision" ADD CONSTRAINT "PlanRevision_planId_fkey" FOREIGN KEY ("planId") REFERENCES "TrajectoryPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PlanRevision" ADD CONSTRAINT "PlanRevision_sourceRevisionId_fkey" FOREIGN KEY ("sourceRevisionId") REFERENCES "PlanRevision"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "PlanRevision" ADD CONSTRAINT "PlanRevision_surveyDatasetId_fkey" FOREIGN KEY ("surveyDatasetId") REFERENCES "SurveyDataset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "SurveyDataset" ADD CONSTRAINT "SurveyDataset_wellboreId_fkey" FOREIGN KEY ("wellboreId") REFERENCES "Wellbore"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Target" ADD CONSTRAINT "Target_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "PlanRevision"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Waypoint" ADD CONSTRAINT "Waypoint_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "PlanRevision"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "TrajectorySection" ADD CONSTRAINT "TrajectorySection_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "PlanRevision"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "EngineeringConstraint" ADD CONSTRAINT "EngineeringConstraint_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "PlanRevision"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Formation" ADD CONSTRAINT "Formation_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CasingPoint" ADD CONSTRAINT "CasingPoint_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "PlanRevision"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "SurveyProgrammeInterval" ADD CONSTRAINT "SurveyProgrammeInterval_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "PlanRevision"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Fault" ADD CONSTRAINT "Fault_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "SpatialFeature" ADD CONSTRAINT "SpatialFeature_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "OffsetLink" ADD CONSTRAINT "OffsetLink_planId_fkey" FOREIGN KEY ("planId") REFERENCES "TrajectoryPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "OffsetLink" ADD CONSTRAINT "OffsetLink_subjectWellId_fkey" FOREIGN KEY ("subjectWellId") REFERENCES "Well"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "OffsetLink" ADD CONSTRAINT "OffsetLink_offsetWellId_fkey" FOREIGN KEY ("offsetWellId") REFERENCES "Well"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "AntiCollisionResult" ADD CONSTRAINT "AntiCollisionResult_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "PlanRevision"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ActualSurvey" ADD CONSTRAINT "ActualSurvey_planId_fkey" FOREIGN KEY ("planId") REFERENCES "TrajectoryPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ActualSurvey" ADD CONSTRAINT "ActualSurvey_datasetId_fkey" FOREIGN KEY ("datasetId") REFERENCES "SurveyDataset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Scenario" ADD CONSTRAINT "Scenario_planId_fkey" FOREIGN KEY ("planId") REFERENCES "TrajectoryPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "SensitivityRun" ADD CONSTRAINT "SensitivityRun_planId_fkey" FOREIGN KEY ("planId") REFERENCES "TrajectoryPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Assumption" ADD CONSTRAINT "Assumption_planId_fkey" FOREIGN KEY ("planId") REFERENCES "TrajectoryPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ExternalOrganisationLink" ADD CONSTRAINT "ExternalOrganisationLink_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Organisation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AuditEvent" ADD CONSTRAINT "AuditEvent_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Organisation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AuditEvent" ADD CONSTRAINT "AuditEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

COMMIT;
