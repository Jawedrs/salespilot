"use client";

import { useMemo, useState } from "react";
import { Search, Users } from "lucide-react";
import { Avatar, ButtonLink } from "@/components/ui";

export type SavedLeadRecord = {
  id: string;
  fullName: string;
  title: string | null;
  department: string | null;
  email: string | null;
  emailStatus: string | null;
  profileUrl: string | null;
  sharingScope: "WORKSPACE" | "SHARED";
  savedAt: string;
  company: { id: string; name: string; domain: string | null };
  evidence: { sourceName: string; sourceUrl: string; summary: string; observedAt: string }[];
};

export function LeadsTable({ records }: { records: SavedLeadRecord[] }) {
  const [query, setQuery] = useState("");
  const visible = useMemo(() => records.filter((lead) => {
    const text = `${lead.fullName} ${lead.title ?? ""} ${lead.department ?? ""} ${lead.company.name} ${lead.company.domain ?? ""} ${lead.email ?? ""}`.toLowerCase();
    return text.includes(query.trim().toLowerCase());
  }), [records, query]);

  return <section className="panel">
    <div className="list-toolbar">
      <div className="filter-row"><label className="search-field"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search saved leads" placeholder="Search people, roles, or companies" /></label></div>
      <div className="list-toolbar-bottom"><div className="tabs"><span className="tab tab-active">Saved leads <span className="tab-count">{visible.length}</span></span></div><span className="table-toolbar-copy">Most recently saved first</span></div>
    </div>
    <div className="table-wrap">
      <table className="data-table">
        <thead><tr><th>Decision maker</th><th>Company</th><th>Email</th><th>Source</th><th>Catalog</th><th>Saved</th></tr></thead>
        <tbody>{visible.map((lead, index) => {
          const source = lead.evidence[0];
          return <tr key={lead.id}>
            <td><div className="person-cell"><Avatar initials={lead.fullName.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()} tone={index % 2 ? "sky" : "sage"} size="sm" /><div><div className="person-name">{lead.fullName}</div><div className="person-role">{[lead.title, lead.department].filter(Boolean).join(" · ") || "Role not recorded"}</div></div></div></td>
            <td><div className="person-name">{lead.company.name}</div><div className="person-role">{lead.company.domain ?? "Domain not recorded"}</div></td>
            <td>{lead.email ? <a className="person-email" href={`mailto:${lead.email}`}>{lead.email}</a> : <span className="source-pending">Not found</span>}{lead.emailStatus ? <div className="person-role">{lead.emailStatus}</div> : null}</td>
            <td>{source ? <a className="source-link" href={source.sourceUrl} target="_blank" rel="noreferrer">{source.sourceName}<span className="sr-only"> (opens in a new tab)</span></a> : <span className="source-pending">Source not recorded</span>}</td>
            <td><span className={`catalog-scope${lead.sharingScope === "SHARED" ? " catalog-scope-shared" : ""}`}>{lead.sharingScope === "SHARED" ? "Shared" : "Workspace"}</span></td>
            <td><time dateTime={lead.savedAt}>{new Date(lead.savedAt).toISOString().slice(0, 10)}</time></td>
          </tr>;
        })}</tbody>
      </table>
      {visible.length === 0 ? <div className="empty-state"><span className="empty-icon"><Users size={18} /></span><h3>{records.length ? "No leads match" : "No saved leads yet"}</h3><p>{records.length ? "Try a broader search." : "Find decision makers in the SalesPilot catalog and save them to this workspace."}</p>{records.length ? <button className="button button-secondary" type="button" onClick={() => setQuery("")}>Clear search</button> : <ButtonLink href="/database?type=people" variant="secondary">Find decision makers</ButtonLink>}</div> : null}
    </div>
    <div className="table-foot"><span>{visible.length} of {records.length} saved leads</span><span>No campaign activity yet</span></div>
  </section>;
}
