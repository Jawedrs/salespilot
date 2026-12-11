"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Building2, Check, Database, Globe2, LockKeyhole, Search, Users } from "lucide-react";
import { PageHeader } from "@/components/ui";

type Evidence = { sourceName: string; sourceUrl: string; summary: string; observedAt: string; confidence: number | null };
type Company = {
  id: string; name: string; domain: string | null; website: string | null; description: string | null;
  industry: string | null; employeeRange: string | null; countryCode: string | null; city: string | null;
  sharingScope: "WORKSPACE" | "SHARED"; updatedAt: string; savedBy: { createdAt: string }[];
  evidence: Evidence[]; _count: { people: number };
};
type Person = {
  id: string; fullName: string; title: string | null; department: string | null; email: string | null;
  emailStatus: string | null; profileUrl: string | null; countryCode: string | null;
  sharingScope: "WORKSPACE" | "SHARED"; updatedAt: string; savedBy: { createdAt: string }[];
  company: { id: string; name: string; domain: string | null }; evidence: Evidence[];
};
type SearchResult = { type: "companies" | "people"; results: Company[] | Person[] };

export function ProspectDatabase({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery);
  const [type, setType] = useState<"companies" | "people">("companies");
  const [results, setResults] = useState<(Company | Person)[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ type });
    if (submittedQuery) params.set("q", submittedQuery);
    fetch(`/api/prospects/search?${params}`, { signal: controller.signal })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? "Prospect search failed.");
        return body as SearchResult;
      })
      .then((body) => setResults(body.results))
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError(cause instanceof Error ? cause.message : "Prospect search failed.");
        setResults([]);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [type, submittedQuery]);

  async function save(type: "company" | "person", id: string) {
    setMessage("");
    try {
      const response = await fetch("/api/prospects/saves", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ type, id }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Save failed.");
      setMessage("Saved to this workspace.");
      setResults((current) => current.map((record) => record.id === id
        ? { ...record, savedBy: [{ createdAt: new Date().toISOString() }] }
        : record));
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Save failed.");
    }
  }

  return <>
    <PageHeader title="Prospect database" description="Search SalesPilot’s catalog. The research agent adds new prospects when discovery is connected." />
    <div className="database-intro">
      <div><span className="database-intro-icon"><Database size={18} /></span><div><strong>One catalog, workspace by workspace</strong><small>Shared prospects are visible with reviewed source evidence. Your saved lists and campaign activity remain private to your workspace.</small></div></div>
      <span className="catalog-source-note"><Globe2 size={14} />SalesPilot catalog</span>
    </div>
    <section className="panel">
      {!loading && error === "Authentication required." ? (
        <div className="catalog-signin-state">
          <span className="empty-icon"><LockKeyhole size={18} /></span>
          <div className="catalog-signin-copy">
            <h2>Sign in to search your prospect catalog</h2>
            <p>Prospect searches and saved leads are scoped to your workspace, so your team’s private records stay private.</p>
          </div>
          <div className="catalog-signin-actions"><Link className="button button-primary" href="/sign-in">Sign in</Link><Link className="button button-secondary" href="/sign-up">Create a workspace</Link></div>
        </div>
      ) : <>
      <div className="database-search-wrap">
        <form className="search-field database-search" onSubmit={(event) => { event.preventDefault(); setSubmittedQuery(query.trim()); }}>
          <Search size={16} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={type === "companies" ? "Company, industry, location, or domain" : "Name, role, email, or company"} aria-label="Search SalesPilot prospect catalog" />
          <button className="button button-primary" type="submit" disabled={loading}>Search catalog</button>
        </form>
        {error ? <p className="catalog-message catalog-error" role="alert">{error}</p> : <p className="catalog-message" role="status">{loading ? "Searching the catalog…" : `${results.length} ${type} in this result set`}</p>}
        {message ? <p className="catalog-message" role="status">{message}</p> : null}
      </div>
      <div className="tabs database-tabs" role="tablist" aria-label="Prospect type">
        <button type="button" role="tab" aria-selected={type === "companies"} className={`tab${type === "companies" ? " tab-active" : ""}`} onClick={() => setType("companies")}><Building2 size={14} />Companies</button>
        <button type="button" role="tab" aria-selected={type === "people"} className={`tab${type === "people" ? " tab-active" : ""}`} onClick={() => setType("people")}><Users size={14} />People</button>
      </div>
      {type === "companies" ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Company</th><th>Industry</th><th>Location</th><th>Employees</th><th>Source</th><th /></tr></thead><tbody>
        {(results as Company[]).map((company) => <tr key={company.id}>
          <td><div className="company-cell"><span className="company-logo">{company.name.slice(0, 1).toUpperCase()}</span><div><div className="company-name">{company.name}</div><div className="company-domain">{company.domain ?? company.website ?? "Website not recorded"}</div></div></div></td>
          <td>{company.industry ?? "—"}</td><td>{[company.city, company.countryCode].filter(Boolean).join(", ") || "—"}</td><td>{company.employeeRange ?? "—"}</td>
          <td>{company.evidence[0] ? <a className="source-link" href={company.evidence[0].sourceUrl} target="_blank" rel="noreferrer">{company.evidence[0].sourceName}<ArrowUpRight size={12} /></a> : <span className="source-pending">Source review pending</span>}</td>
          <td><button className="button button-small button-secondary" type="button" disabled={company.savedBy.length > 0} onClick={() => save("company", company.id)}>{company.savedBy.length ? <><Check size={13} />Saved</> : "Save"}</button></td>
        </tr>)}
      </tbody></table></div> : <div className="table-wrap"><table className="data-table"><thead><tr><th>Person</th><th>Company</th><th>Email</th><th>Title</th><th>Source</th><th /></tr></thead><tbody>
        {(results as Person[]).map((person) => <tr key={person.id}>
          <td><div className="person-name">{person.fullName}</div><div className="person-role">{person.department ?? "Decision maker"}</div></td><td>{person.company.name}</td><td>{person.email ?? "—"}</td><td>{person.title ?? "—"}</td>
          <td>{person.evidence[0] ? <a className="source-link" href={person.evidence[0].sourceUrl} target="_blank" rel="noreferrer">{person.evidence[0].sourceName}<ArrowUpRight size={12} /></a> : <span className="source-pending">Source review pending</span>}</td>
          <td><button className="button button-small button-secondary" type="button" disabled={person.savedBy.length > 0} onClick={() => save("person", person.id)}>{person.savedBy.length ? <><Check size={13} />Saved</> : "Save"}</button></td>
        </tr>)}
      </tbody></table></div>}
      {!loading && !error && results.length === 0 ? <div className="empty-state"><span className="empty-icon">{type === "companies" ? <Building2 size={18} /> : <Users size={18} />}</span><h3>{submittedQuery ? "No matching prospects yet" : "The catalog is ready for prospects"}</h3><p>{submittedQuery ? "SalesPilot will search its catalog first. Agent-led discovery will add new records when a research source is connected." : "No prospect records are available yet. New discoveries will appear here with their source and review status."}</p></div> : null}
      <div className="table-foot"><span>{loading ? "Loading catalog" : `${results.length} ${type}`}</span><span>New discoveries enter the catalog with their source attached</span></div>
      </>}
    </section>
  </>;
}
