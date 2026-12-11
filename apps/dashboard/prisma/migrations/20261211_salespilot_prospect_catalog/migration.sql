CREATE TYPE "ProspectSharingScope" AS ENUM ('WORKSPACE', 'SHARED');
CREATE TYPE "DiscoveryRunStatus" AS ENUM ('QUEUED', 'RESEARCHING', 'COMPLETED', 'FAILED');

ALTER TABLE "prospect_company"
ADD COLUMN "canonicalDomain" TEXT,
ADD COLUMN "sharingScope" "ProspectSharingScope" NOT NULL DEFAULT 'WORKSPACE';

ALTER TABLE "prospect_person"
ADD COLUMN "normalizedEmail" TEXT,
ADD COLUMN "canonicalProfileUrl" TEXT,
ADD COLUMN "sharingScope" "ProspectSharingScope" NOT NULL DEFAULT 'WORKSPACE';

CREATE UNIQUE INDEX "prospect_company_canonicalDomain_key" ON "prospect_company"("canonicalDomain");
CREATE UNIQUE INDEX "prospect_person_companyId_normalizedEmail_key" ON "prospect_person"("companyId", "normalizedEmail");
CREATE UNIQUE INDEX "prospect_person_companyId_canonicalProfileUrl_key" ON "prospect_person"("companyId", "canonicalProfileUrl");

CREATE TABLE "prospect_evidence" (
    "id" TEXT NOT NULL,
    "companyId" TEXT,
    "personId" TEXT,
    "sourceName" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "sourceRecordId" TEXT,
    "fieldName" TEXT,
    "summary" TEXT NOT NULL,
    "confidence" INTEGER,
    "sharingApproved" BOOLEAN NOT NULL DEFAULT false,
    "observedAt" TIMESTAMP(3) NOT NULL,
    "capturedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "prospect_evidence_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "discovery_run" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "createdByUserId" TEXT NOT NULL,
    "query" VARCHAR(500) NOT NULL,
    "status" "DiscoveryRunStatus" NOT NULL DEFAULT 'QUEUED',
    "resultCount" INTEGER NOT NULL DEFAULT 0,
    "errorSummary" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    CONSTRAINT "discovery_run_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "prospect_evidence_companyId_observedAt_idx" ON "prospect_evidence"("companyId", "observedAt");
CREATE INDEX "prospect_evidence_personId_observedAt_idx" ON "prospect_evidence"("personId", "observedAt");
CREATE INDEX "prospect_evidence_sourceName_sourceRecordId_idx" ON "prospect_evidence"("sourceName", "sourceRecordId");
CREATE INDEX "discovery_run_organizationId_status_createdAt_idx" ON "discovery_run"("organizationId", "status", "createdAt");
CREATE INDEX "discovery_run_createdByUserId_idx" ON "discovery_run"("createdByUserId");

ALTER TABLE "prospect_evidence" ADD CONSTRAINT "prospect_evidence_companyId_fkey"
FOREIGN KEY ("companyId") REFERENCES "prospect_company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "prospect_evidence" ADD CONSTRAINT "prospect_evidence_personId_fkey"
FOREIGN KEY ("personId") REFERENCES "prospect_person"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "discovery_run" ADD CONSTRAINT "discovery_run_organizationId_fkey"
FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "discovery_run" ADD CONSTRAINT "discovery_run_organizationId_createdByUserId_fkey"
FOREIGN KEY ("organizationId", "createdByUserId") REFERENCES "member"("organizationId", "userId") ON DELETE CASCADE ON UPDATE CASCADE;
