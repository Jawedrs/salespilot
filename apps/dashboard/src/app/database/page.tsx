import { Database, Globe2, Plus, Search, Users } from "lucide-react";
import Link from "next/link";
import { ButtonLink, DemoHint, PageHeader, Status } from "@/components/ui";
import { companies, leads } from "@/lib/demo-data";

export default async function DatabasePage({ searchParams }: { searchParams: Promise<{ q?: string; type?: string }> }) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().toLowerCase();
  const type = params.type === "people" ? "people" : "companies";
  const companyMatches = companies.filter((company) => `${company.name} ${company.domain} ${company.industry} ${company.location}`.toLowerCase().includes(query));
  const leadMatches = leads.filter((lead) => `${lead.name} ${lead.title} ${lead.company} ${lead.segment}`.toLowerCase().includes(query));

  return <>
    <PageHeader title="Prospect database" description="Find companies and decision makers from the prospect inventory." actions={<ButtonLink href="/campaigns/new"><Plus size={15} />Use in a campaign</ButtonLink>} />
    <div className="database-intro"><div><span className="database-intro-icon"><Database size={18} /></span><div><strong>Search prospect companies and people</strong><small>Start with the database. Add your website when you want buyer matching based on what you sell.</small></div></div><Link href="/campaigns/new"><Globe2 size={14} /> Match buyers to my website</Link></div>
    <section className="panel">
      <div className="database-search-wrap"><form action="/database" className="search-field database-search"><Search size={16} /><input type="search" name="q" defaultValue={params.q} placeholder={type === "companies" ? "Company, industry, location, or domain" : "Name, role, company, or segment"} aria-label="Search prospect database"/><input type="hidden" name="type" value={type}/><button className="button button-primary" type="submit">Search database</button></form><DemoHint>Illustrative inventory for preview. Live prospect database access is not connected.</DemoHint></div>
      <div className="tabs database-tabs"><Link className={`tab${type === "companies" ? " tab-active" : ""}`} href={`/database?type=companies${query ? `&q=${encodeURIComponent(query)}` : ""}`}><Database size={14}/>Companies <span className="tab-count">{companyMatches.length}</span></Link><Link className={`tab${type === "people" ? " tab-active" : ""}`} href={`/database?type=people${query ? `&q=${encodeURIComponent(query)}` : ""}`}><Users size={14}/>People <span className="tab-count">{leadMatches.length}</span></Link></div>
      {type === "companies" ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Company</th><th>Industry</th><th>Location</th><th>Employees</th><th>Fit</th><th /></tr></thead><tbody>{companyMatches.map((company) => <tr key={company.id}><td><div className="company-cell"><span className="company-logo">{company.initials}</span><div><div className="company-name">{company.name}</div><div className="company-domain">{company.domain}</div></div></div></td><td>{company.industry}</td><td>{company.location}</td><td>{company.employees}</td><td><span className="fit-value">{company.fit}%</span></td><td><Status tone="blue">Example record</Status></td></tr>)}</tbody></table>{companyMatches.length === 0 ? <div className="empty-state"><span className="empty-icon"><Database size={18}/></span><h3>No example companies found</h3><p>Try a company name, healthcare, or a city such as Seattle.</p></div> : null}</div> : <div className="table-wrap"><table className="data-table"><thead><tr><th>Decision maker</th><th>Company</th><th>Role</th><th>Buyer segment</th><th>Contact status</th></tr></thead><tbody>{leadMatches.map((lead) => <tr key={lead.id}><td><div className="person-name">{lead.name}</div><div className="person-email">{lead.email}</div></td><td>{lead.company}</td><td>{lead.title}</td><td>{lead.segment}</td><td><Status tone={lead.tone}>{lead.status}</Status></td></tr>)}</tbody></table>{leadMatches.length === 0 ? <div className="empty-state"><span className="empty-icon"><Users size={18}/></span><h3>No example people found</h3><p>Try searching by a role, person, or company.</p></div> : null}</div>}
      <div className="table-foot"><span>{type === "companies" ? companyMatches.length : leadMatches.length} example {type} · {query ? "filtered" : "in preview inventory"}</span><span>Licensed data connection required for live results</span></div>
    </section>
  </>;
}
