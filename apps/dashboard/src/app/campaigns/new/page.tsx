"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Database, Globe2, Layers3 } from "lucide-react";
import { useRouter } from "next/navigation";
import { DemoHint, PageHeader } from "@/components/ui";

const modes = [
  { id: "DATABASE", name: "Search the prospect database", detail: "Find companies and decision makers already in the prospect inventory.", icon: Database },
  { id: "WEBSITE", name: "Match buyers to my website", detail: "Describe what your business sells, then identify likely buyer companies.", icon: Globe2 },
  { id: "COMBINED", name: "Use both sources", detail: "Combine existing prospect records with website-based buyer matching.", icon: Layers3 },
] as const;

export default function NewCampaignPage() {
  const [mode, setMode] = useState<(typeof modes)[number]["id"]>("DATABASE");
  const [website, setWebsite] = useState("");
  const router = useRouter();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const source = params.get("source");
    const incomingWebsite = params.get("website");
    if (source === "website") setMode("WEBSITE");
    if (source === "database") setMode("DATABASE");
    if (incomingWebsite) setWebsite(incomingWebsite);
  }, []);
  return <><PageHeader title="Create a campaign" description="Choose how SalesPilot should find likely buyers. You can start with the shared catalog or add your website for buyer matching."/><section className="panel panel-pad"><div className="form-stack"><div><div className="section-heading"><h2>Prospect source</h2><span className="table-toolbar-copy">Choose one or combine both</span></div><div className="source-choice-grid">{modes.map(({ id, name, detail, icon: Icon }) => <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)} className={`source-choice${mode === id ? " source-choice-selected" : ""}`}><span className="source-choice-icon"><Icon size={17}/></span><strong>{name}</strong><small>{detail}</small><span className="source-choice-check"><Check size={11}/></span></button>)}</div></div>{mode !== "DATABASE" ? <label className="field-label">Your business website <small>This describes your offer and likely buyers; it is not a prospect company.</small><input className="text-input" type="url" value={website} onChange={(event) => setWebsite(event.target.value)} placeholder="https://yourcompany.com"/></label> : <div className="onboarding-source"><Database size={17}/><div><strong>SalesPilot prospect catalog</strong>Search existing records first. When no suitable leads are available, the research agent can discover new prospects from configured sources.</div></div>}<label className="field-label">Campaign name<input className="text-input" placeholder="e.g. Healthcare operations teams"/></label><div className="form-footer"><DemoHint>Campaign creation and agent discovery are still in development.</DemoHint><button className="button button-primary" type="button" onClick={() => router.push("/database")}><span>Continue to prospect search</span><ArrowRight size={15}/></button></div></div></section></>;
}
