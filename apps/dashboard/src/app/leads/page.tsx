import { Plus, Users } from "lucide-react";
import { LeadsTable } from "@/components/leads-table";
import { ButtonLink, PageHeader } from "@/components/ui";
import { leads } from "@/lib/demo-data";

export default function LeadsPage() {
  return (
    <>
      <PageHeader
        title="Leads"
        description="Decision makers found in the prospect database and matched to your buyer segments."
        actions={<ButtonLink href="/database" variant="secondary"><Users size={15} />Find decision makers</ButtonLink>}
      />
      <LeadsTable records={leads} />
    </>
  );
}
