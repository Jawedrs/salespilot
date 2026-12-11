import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

type PageContext = { hostname: string; url: string } | null;

function BrandMark() {
  return <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /><i /></span>;
}

function SidePanel() {
  const [page, setPage] = useState<PageContext>(null);
  const [mode, setMode] = useState<"website" | "database">("website");

  useEffect(() => {
    chrome.tabs.query({ active: true, lastFocusedWindow: true }, ([tab]) => {
      if (!tab?.url) return;
      try {
        const url = new URL(tab.url);
        if (url.protocol === "http:" || url.protocol === "https:") {
          setPage({ hostname: url.hostname.replace(/^www\./, ""), url: url.origin });
        }
      } catch {
        setPage(null);
      }
    });
  }, []);

  const openCampaign = () => {
    const query = new URLSearchParams({ source: mode });
    if (mode === "website" && page) query.set("website", page.url);
    chrome.tabs.create({ url: `http://localhost:3000/campaigns/new?${query.toString()}` });
  };

  return (
    <main className="panel">
      <header className="topbar">
        <div className="brand"><BrandMark /><span>SalesPilot</span></div>
        <span className="topbar-note">PROSPECTING</span>
      </header>

      <section className="page-context" aria-label="Current website">
        <span className="site-avatar" aria-hidden="true">{page?.hostname.slice(0, 1).toUpperCase() ?? "·"}</span>
        <div className="site-copy">
          <span className="site-label">CURRENT WEBSITE</span>
          <strong>{page?.hostname ?? "No website detected"}</strong>
        </div>
        {page && <span className="context-status" aria-label="Website available">✓</span>}
      </section>

      <div className="intro">
        <p className="eyebrow">Find your next customers</p>
        <h1>Start with your business.<br />Find the right buyers.</h1>
        <p className="description">Use this website to understand what you sell, or search the prospect database directly.</p>
      </div>

      <div className="mode-switch" role="tablist" aria-label="Prospect discovery method">
        <button type="button" role="tab" aria-selected={mode === "website"} className={mode === "website" ? "selected" : ""} onClick={() => setMode("website")}>
          <span className="mode-icon" aria-hidden="true">⌂</span>From this website
        </button>
        <button type="button" role="tab" aria-selected={mode === "database"} className={mode === "database" ? "selected" : ""} onClick={() => setMode("database")}>
          <span className="mode-icon grid-icon" aria-hidden="true">▦</span>Prospect database
        </button>
      </div>

      <section className="method-card" aria-live="polite">
        {mode === "website" ? (
          <>
            <div className="method-heading"><span className="method-symbol" aria-hidden="true">↗</span><h2>Match buyers to your offer</h2></div>
            <p>SalesPilot uses your business website as seller context, then helps you find companies that may need what you offer.</p>
            <div className="signal-row"><span className="signal-dot" />{page ? `Ready to use ${page.hostname}` : "Open a business website to use it as context"}</div>
          </>
        ) : (
          <>
            <div className="method-heading"><span className="method-symbol database-symbol" aria-hidden="true">⌕</span><h2>Search existing prospects</h2></div>
            <p>Start with companies and decision makers from the prospect database. Add your buyer criteria in campaign setup.</p>
            <div className="signal-row"><span className="signal-dot muted-dot" />Database connection required to show live matches</div>
          </>
        )}
      </section>

      <div className="bottom-area">
        <button className="primary-button" type="button" onClick={openCampaign}>
          Set up prospect search <span aria-hidden="true">→</span>
        </button>
        <p className="privacy-note"><span aria-hidden="true">⌑</span> You review matches before saving them</p>
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<SidePanel />);
