"use client";

import { useMemo, useState } from "react";
import { Filter, Search, Users } from "lucide-react";
import type { LeadRecord } from "@/lib/demo-data";
import { Avatar, Status } from "@/components/ui";

export function LeadsTable({ records }: { records: LeadRecord[] }) {
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("All stages");
  const [message, setMessage] = useState("");
  const visible = useMemo(() => records.filter((lead) => {
    const text = `${lead.name} ${lead.title} ${lead.company} ${lead.email} ${lead.segment}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (stage === "All stages" || lead.status === stage);
  }), [records, query, stage]);

  return (
    <section className="panel">
      <div className="list-toolbar">
        <div className="filter-row">
          <label className="search-field"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search leads" placeholder="Search people, roles, or companies" /></label>
          <label className="filter-control"><Filter size={14} /><select className="select-field" value={stage} onChange={(event) => setStage(event.target.value)} aria-label="Filter by stage"><option>All stages</option>{[...new Set(records.map((lead) => lead.status))].map((status) => <option key={status}>{status}</option>)}</select></label>
        </div>
        <div className="list-toolbar-bottom"><div className="tabs"><button type="button" className="tab tab-active">All leads <span className="tab-count">{records.length}</span></button><button type="button" className="tab" onClick={() => setStage("Contact found")}>New contacts</button><button type="button" className="tab" onClick={() => setStage("Positive reply")}>Positive replies</button></div><span className="table-toolbar-copy">Updated just now</span></div>
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Decision maker</th><th>Company</th><th>Example address</th><th>Buyer segment</th><th>Stage</th><th>Next step</th></tr></thead>
          <tbody>{visible.map((lead, index) => (
            <tr key={lead.id}>
              <td><div className="person-cell"><Avatar initials={lead.initials} tone={index % 2 ? "sky" : "sage"} size="sm" /><div><div className="person-name">{lead.name}</div><div className="person-role">{lead.title}</div></div></div></td>
              <td>{lead.company}</td><td><span className="email-cell">{lead.email}<small>Illustrative record</small></span></td><td>{lead.segment}</td><td><Status tone={lead.tone}>{lead.status}</Status></td><td><button className="table-action" type="button" onClick={() => setMessage(`The ${lead.status.toLowerCase()} action for ${lead.name} is a preview.`)}>{lead.status === "Draft ready" ? "Review email" : lead.status === "Positive reply" ? "View reply" : lead.status === "Meeting booked" ? "View meeting" : "View activity"}</button></td>
            </tr>
          ))}</tbody>
        </table>
        {visible.length === 0 ? <div className="empty-state"><span className="empty-icon"><Users size={18} /></span><h3>No leads match</h3><p>Try a broader search or choose another stage.</p><button className="button button-secondary" type="button" onClick={() => { setQuery(""); setStage("All stages"); }}>Clear filters</button></div> : null}
      </div>
      <div className="table-foot"><span>{visible.length} decision makers</span><span>Sample workspace data</span></div>
      {message ? <div role="status" className="inline-message"><span>{message}</span><button type="button" aria-label="Dismiss message" onClick={() => setMessage("")}>×</button></div> : null}
    </section>
  );
}
