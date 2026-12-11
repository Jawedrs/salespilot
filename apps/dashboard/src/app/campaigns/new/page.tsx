"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Database, Globe2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { DemoHint, PageHeader } from "@/components/ui";

export default function NewCampaignPage() {
  const [website, setWebsite] = useState("");
  const router = useRouter();

  useEffect(() => {
    const incomingWebsite = new URLSearchParams(window.location.search).get("website");
    if (incomingWebsite) setWebsite(incomingWebsite);
  }, []);

  return (
    <>
      <PageHeader
        title="Create a campaign"
        description="Tell SalesPilot what you sell. It checks your saved prospects first, then looks for more automatically."
      />
      <section className="panel panel-pad">
        <div className="form-stack">
          <div className="section-heading">
            <h2>Help us understand your business</h2>
            <span className="table-toolbar-copy">One detail is enough to get started</span>
          </div>
          <label className="field-label">
            Your website
            <small>SalesPilot uses it to understand your product, customers, and likely buyers.</small>
            <input
              className="text-input"
              type="url"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
              placeholder="https://yourcompany.com"
            />
          </label>
          <div className="onboarding-source onboarding-auto-search">
            <div className="onboarding-auto-icons"><Database size={16} /><ArrowRight size={12} /><Globe2 size={16} /></div>
            <div>
              <strong>Prospect discovery runs automatically</strong>
              We’ll search SalesPilot’s catalog first. If it doesn’t have enough suitable people, the agent will research public company sources and save the sourced prospects for your workspace.
            </div>
          </div>
          <label className="field-label">
            Campaign name
            <input className="text-input" placeholder="e.g. Healthcare operations teams" />
          </label>
          <div className="form-footer">
            <DemoHint>Automatic research and campaign creation are still in development.</DemoHint>
            <button className="button button-primary" type="button" onClick={() => router.push(website ? `/database?website=${encodeURIComponent(website)}` : "/database")}>
              <span>Find prospects</span><ArrowRight size={15} />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
