import { Users } from "lucide-react";
import Link from "next/link";
import { LeadsTable, type SavedLeadRecord } from "@/components/leads-table";
import { ButtonLink, PageHeader } from "@/components/ui";
import { OrganizationAccessError, requireActiveOrganizationMember } from "@/lib/organization-access";
import { prisma } from "@/lib/prisma";

export default async function LeadsPage() {
  let records: SavedLeadRecord[] = [];
  let accessError: OrganizationAccessError | null = null;
  try {
    const { membership } = await requireActiveOrganizationMember();
    const organizationId = membership.organizationId;
    const saved = await prisma.savedPerson.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      select: {
        createdAt: true,
        person: {
          select: {
            id: true, fullName: true, title: true, department: true, email: true,
            emailStatus: true, profileUrl: true, sharingScope: true,
            company: { select: { id: true, name: true, domain: true } },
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
    records = saved.map(({ createdAt, person }) => ({
      ...person,
      savedAt: createdAt.toISOString(),
      evidence: person.evidence.map((item) => ({ ...item, observedAt: item.observedAt.toISOString() })),
    }));
  } catch (error) {
    if (error instanceof OrganizationAccessError) accessError = error;
    else throw error;
  }

  return (
    <>
      <PageHeader
        title="Leads"
        description="Decision makers your team saved from SalesPilot’s prospect catalog."
        actions={<ButtonLink href="/database" variant="secondary"><Users size={15} />Find decision makers</ButtonLink>}
      />
      {accessError ? (
        <section className="panel"><div className="empty-state"><span className="empty-icon"><Users size={18} /></span><h3>{accessError.status === 401 ? "Sign in to see your leads" : "Workspace access required"}</h3><p>{accessError.message}</p><Link className="button button-secondary" href={accessError.status === 401 ? "/sign-in" : "/database"}>{accessError.status === 401 ? "Sign in" : "Open the prospect catalog"}</Link></div></section>
      ) : <LeadsTable records={records} />}
    </>
  );
}
