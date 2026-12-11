ALTER TABLE "prospect_evidence" ADD COLUMN "ownerOrganizationId" TEXT;
CREATE INDEX "prospect_evidence_ownerOrganizationId_idx" ON "prospect_evidence"("ownerOrganizationId");
ALTER TABLE "prospect_evidence" ADD CONSTRAINT "prospect_evidence_ownerOrganizationId_fkey"
FOREIGN KEY ("ownerOrganizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
