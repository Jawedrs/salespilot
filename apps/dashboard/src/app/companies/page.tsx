import { ArrowDownUp, Building2, Plus } from "lucide-react";
import { CompaniesTable } from "@/components/companies-table";
import { ButtonLink, PageHeader } from "@/components/ui";
import { companies } from "@/lib/demo-data";

export default function CompaniesPage() {
  return (
    <>
      <PageHeader
        title="Companies"
        description="Accounts your team has saved from the prospect database and campaigns."
        actions={<><ButtonLink href="/database" variant="secondary"><Building2 size={15} />Search database</ButtonLink><ButtonLink href="/campaigns/new"><Plus size={15} />New campaign</ButtonLink></>}
      />
      <CompaniesTable records={companies.filter((company) => company.saved)} />
    </>
  );
}
