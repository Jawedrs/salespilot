ALTER TABLE "prospect_company" ADD COLUMN "ownerOrganizationId" TEXT;
ALTER TABLE "prospect_person" ADD COLUMN "ownerOrganizationId" TEXT;

DROP INDEX "prospect_company_source_sourceId_key";
DROP INDEX "prospect_company_canonicalDomain_key";
DROP INDEX "prospect_person_source_sourceId_key";
DROP INDEX "prospect_person_companyId_normalizedEmail_key";
DROP INDEX "prospect_person_companyId_canonicalProfileUrl_key";

CREATE UNIQUE INDEX "prospect_company_ownerOrganizationId_source_sourceId_key"
ON "prospect_company"("ownerOrganizationId", "source", "sourceId");
CREATE UNIQUE INDEX "prospect_company_ownerOrganizationId_canonicalDomain_key"
ON "prospect_company"("ownerOrganizationId", "canonicalDomain");
CREATE UNIQUE INDEX "prospect_company_shared_canonicalDomain_key"
ON "prospect_company"("canonicalDomain")
WHERE "ownerOrganizationId" IS NULL AND "sharingScope" = 'SHARED';
CREATE UNIQUE INDEX "prospect_company_shared_source_sourceId_key"
ON "prospect_company"("source", "sourceId")
WHERE "ownerOrganizationId" IS NULL AND "sharingScope" = 'SHARED';

CREATE UNIQUE INDEX "prospect_person_ownerOrganizationId_source_sourceId_key"
ON "prospect_person"("ownerOrganizationId", "source", "sourceId");
CREATE UNIQUE INDEX "prospect_person_ownerOrganizationId_companyId_normalizedEmail_key"
ON "prospect_person"("ownerOrganizationId", "companyId", "normalizedEmail");
CREATE UNIQUE INDEX "prospect_person_ownerOrganizationId_companyId_canonicalProfileUrl_key"
ON "prospect_person"("ownerOrganizationId", "companyId", "canonicalProfileUrl");
CREATE UNIQUE INDEX "prospect_person_shared_companyId_normalizedEmail_key"
ON "prospect_person"("companyId", "normalizedEmail")
WHERE "ownerOrganizationId" IS NULL AND "sharingScope" = 'SHARED';
CREATE UNIQUE INDEX "prospect_person_shared_companyId_canonicalProfileUrl_key"
ON "prospect_person"("companyId", "canonicalProfileUrl")
WHERE "ownerOrganizationId" IS NULL AND "sharingScope" = 'SHARED';
CREATE UNIQUE INDEX "prospect_person_shared_source_sourceId_key"
ON "prospect_person"("source", "sourceId")
WHERE "ownerOrganizationId" IS NULL AND "sharingScope" = 'SHARED';

ALTER TABLE "prospect_company" ADD CONSTRAINT "prospect_company_ownerOrganizationId_fkey"
FOREIGN KEY ("ownerOrganizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "prospect_person" ADD CONSTRAINT "prospect_person_ownerOrganizationId_fkey"
FOREIGN KEY ("ownerOrganizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
