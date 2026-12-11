"use client";

import { useMemo, useState } from "react";
import { Building2, Filter, Search } from "lucide-react";
import { ButtonLink } from "@/components/ui";

export type SavedCompanyRecord = {
  id: string;
  name: string;
  domain: string | null;
  website: string | null;
  industry: string | null;
  employeeRange: string | null;
  countryCode: string | null;
  city: string | null;
  sharingScope: "WORKSPACE" | "SHARED";
  savedAt: string;
  evidence: { sourceName: string; sourceUrl: string; summary: string; observedAt: string }[];
};

export function CompaniesTable({ records }: { records: SavedCompanyRecord[] }) {
  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState("All industries");
  const industries = useMemo(() => [...new Set(records.map((record) => record.industry).filter((value): value is string => Boolean(value)))].sort(), [records]);
  const visible = useMemo(() => records.filter((company) => {
    const text = `${company.name} ${company.domain ?? ""} ${company.industry ?? ""} ${company.city ?? ""} ${company.countryCode ?? ""}`.toLowerCase();
    return text.includes(query.trim().toLowerCase()) && (industry === "All industries" || company.industry === industry);
  }), [records, query, industry]);

  return <section className="panel">
    <div className="companies-toolbar">
      <div className="filter-row companies-filters">
        <label className="search-field"><Search size={15} /><input aria-label="Search saved companies" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search accounts" /></label>
        <label className="filter-control"><Filter size={14} /><select className="select-field" aria-label="Filter by industry" value={industry} onChange={(event) => setIndustry(event.target.value)}><option>All industries</option>{industries.map((value) => <option key={value}>{value}</option>)}</select></label>
      </div>
      <div className="companies-meta"><span>{visible.length} saved {visible.length === 1 ? "company" : "companies"}</span><span>Most recently saved first</span></div>
    </div>
    <div className="table-wrap">
      <table className="data-table company-data-table">
        <thead><tr><th>Company</th><th>Industry</th><th>Location</th><th>Employees</th><th>Catalog</th><th>Source</th></tr></thead>
        <tbody>{visible.map((company) => {
          const source = company.evidence[0];
          return <tr key={company.id}>
            <td><div className="company-cell"><span className="company-logo">{company.name.slice(0, 1).toUpperCase()}</span><div><div className="company-name">{company.name}</div><div className="company-domain">{company.domain ?? company.website ?? "Website not recorded"}</div></div></div></td>
            <td>{company.industry ?? "—"}</td>
            <td>{[company.city, company.countryCode].filter(Boolean).join(", ") || "—"}</td>
            <td>{company.employeeRange ?? "—"}</td>
            <td><span className={`catalog-scope${company.sharingScope === "SHARED" ? " catalog-scope-shared" : ""}`}>{company.sharingScope === "SHARED" ? "Shared" : "Workspace"}</span></td>
            <td>{source ? <a className="source-link" href={source.sourceUrl} target="_blank" rel="noreferrer">{source.sourceName}<span className="sr-only"> (opens in a new tab)</span></a> : <span className="source-pending">Source not recorded</span>}</td>
          </tr>;
        })}</tbody>
      </table>
      {visible.length === 0 ? <div className="empty-state"><span className="empty-icon"><Building2 size={18} /></span><h3>{records.length ? "No companies match" : "No saved companies yet"}</h3><p>{records.length ? "Try another name or clear the industry filter." : "Search the SalesPilot catalog and save the companies you want to work with."}</p>{records.length ? <button className="button button-secondary" type="button" onClick={() => { setQuery(""); setIndustry("All industries"); }}>Clear filters</button> : <ButtonLink href="/database" variant="secondary">Search the catalog</ButtonLink>}</div> : null}
    </div>
    <div className="table-foot"><span>Showing {visible.length} of {records.length} saved accounts</span><span>Workspace activity stays private</span></div>
  </section>;
}
