import { ProspectDatabase } from "@/components/prospect-database";

export default async function DatabasePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const params = await searchParams;
  return <ProspectDatabase initialQuery={params.q ?? ""} />;
}
