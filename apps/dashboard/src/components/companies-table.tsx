"use client";

import { useMemo, useState } from "react";
import { ArrowDownUp, ArrowRight, Building2, Filter, Search } from "lucide-react";
import type { CompanyRecord } from "@/lib/demo-data";
import { Status } from "@/components/ui";

export function CompaniesTable({ records }: { records: CompanyRecord[] }) {
  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState("All industries");
  const [message, setMessage] = useState("");
  const visible = useMemo(() => records.filter((company) => {
    const text = `${company.name} ${company.domain} ${company.description} ${company.location}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (industry === "All industries" || company.industry === industry);
  }), [records, query, industry]);

  return (
    <section className="panel">
      <div className="companies-toolbar">
        <div className="filter-row companies-filters">
          <label className="search-field"><Search size={15} /><input aria-label="Search saved companies" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search accounts" /></label>
          <label className="filter-control"><Filter size={14} /><select className="select-field" aria-label="Filter by industry" value={industry} onChange={(event) => setIndustry(event.target.value)}><option>All industries</option><option>Healthcare</option></select></label>
          <button className="filter-button" type="button"><ArrowDownUp size={14} />Sort</button>
        </div>
        <div className="companies-meta"><span>{visible.length} accounts</span><span>Sorted by recently added</span></div>
      </div>
      <div className="table-wrap">
        <table className="data-table company-data-table">
          <thead><tr><th>Company</th><th>Industry</th><th>Location</th><th>Employees</th><th>Best fit</th><th>Saved from</th><th /></tr></thead>
          <tbody>{visible.map((company) => (
            <tr key={company.id}>
              <td><div className="company-cell"><span className="company-logo">{company.initials}</span><div><div className="company-name">{company.name}</div><div className="company-domain">{company.domain}</div></div></div></td>
              <td>{company.industry}</td><td>{company.location}</td><td>{company.employees}</td><td><span className="fit-value">{company.fit}%</span></td><td><Status tone={company.id === "harborview" ? "green" : "blue"}>{company.id === "harborview" ? "Website match" : "Database"}</Status></td>
              <td><button className="icon-button" type="button" aria-label={`Open ${company.name}`} onClick={() => setMessage(`${company.name} details are part of this sample workspace.`)}><ArrowRight size={15} /></button></td>
            </tr>
          ))}</tbody>
        </table>
        {visible.length === 0 ? <div className="empty-state"><span className="empty-icon"><Building2 size={18} /></span><h3>No companies match</h3><p>Try another company name or remove the industry filter.</p><button className="button button-secondary" type="button" onClick={() => { setQuery(""); setIndustry("All industries"); }}>Clear filters</button></div> : null}
      </div>
      <div className="table-foot"><span>Showing {visible.length} of {records.length} saved accounts</span><span>Sample workspace data</span></div>
      {message ? <div role="status" className="inline-message"><span>{message}</span><button type="button" onClick={() => setMessage("")} aria-label="Dismiss message">×</button></div> : null}
    </section>
  );
}
