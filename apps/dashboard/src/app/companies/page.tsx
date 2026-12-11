import { Building2, Plus } from "lucide-react";
import Link from "next/link";
import { CompaniesTable, type SavedCompanyRecord } from "@/components/companies-table";
import { ButtonLink, PageHeader } from "@/components/ui";
import { OrganizationAccessError, requireActiveOrganizationMember } from "@/lib/organization-access";
import { prisma } from "@/lib/prisma";

export default async function CompaniesPage() {
  let records: SavedCompanyRecord[] = [];
  let accessError: OrganizationAccessError | null = null;
  try {
    const { membership } = await requireActiveOrganizationMember();
    const organizationId = membership.organizationId;
    const saved = await prisma.savedCompany.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      select: {
        createdAt: true,
        company: {
          select: {
            id: true, name: true, domain: true, website: true, industry: true,
            employeeRange: true, countryCode: true, city: true, sharingScope: true,
            evidence: {
              where: { OR: [
                { sharingApproved: true, ownerOrganizationId: null },
                { ownerOrganizationId: organizationId },
              ] },
              orderBy: { observedAt: "desc" }, take: 3,
              select: { sourceName: true, sourceUrl: true, summary: true, observedAt: true },
            },
          },
        },
      },
    });
    records = saved.map(({ createdAt, company }) => ({
      ...company,
      savedAt: createdAt.toISOString(),
      evidence: company.evidence.map((item) => ({ ...item, observedAt: item.observedAt.toISOString() })),
    }));
  } catch (error) {
    if (error instanceof OrganizationAccessError) accessError = error;
    else throw error;
  }

  return (
    <>
      <PageHeader
        title="Companies"
        description="Companies your team saved from SalesPilot’s prospect catalog."
        actions={<><ButtonLink href="/database" variant="secondary"><Building2 size={15} />Search database</ButtonLink><ButtonLink href="/campaigns/new"><Plus size={15} />New campaign</ButtonLink></>}
      />
      {accessError ? (
        <section className="panel"><div className="empty-state"><span className="empty-icon"><Building2 size={18} /></span><h3>{accessError.status === 401 ? "Sign in to see your companies" : "Workspace access required"}</h3><p>{accessError.message}</p><Link className="button button-secondary" href={accessError.status === 401 ? "/sign-in" : "/database"}>{accessError.status === 401 ? "Sign in" : "Open the prospect catalog"}</Link></div></section>
      ) : <CompaniesTable records={records} />}
    </>
  );
}
