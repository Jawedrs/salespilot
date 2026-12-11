import Link from "next/link";
import {
  ArrowUpRight, CalendarCheck2, Check, ChevronDown, Mail, MessageCircle, Plus,
} from "lucide-react";
import { Avatar, ButtonLink, PageHeader, SectionHeading, Status } from "@/components/ui";
import { leads } from "@/lib/demo-data";

const workflow = [
  { label: "Understand your offer", detail: "Northstar Labs · website profile ready", done: true },
  { label: "Explore your market", detail: "8 competitors added to market context", done: true },
  { label: "Choose buyer segments", detail: "Independent clinics · Regional care groups", done: true },
  { label: "Find prospect companies", detail: "321 matches across 2 segments", done: true },
  { label: "Find decision makers", detail: "142 contacts with business emails", done: true },
  { label: "Review personalized emails", detail: "4 drafts are ready for your review", done: false, current: true },
];

export default function OverviewPage() {
  return (
    <>
      <PageHeader
        title="Campaign pulse"
        description="A clear view of new prospects, conversations, and what needs your attention."
        actions={<ButtonLink href="/campaigns/new"><Plus size={15} />New campaign</ButtonLink>}
      />

      <div className="overview-intro">
        <p>Here’s how your campaigns are moving this week.</p>
        <button type="button" className="range-control">Last 7 days <ChevronDown size={13} /></button>
      </div>

      <section className="metric-strip" aria-label="Campaign metrics">
        <Metric label="Emails sent" value="168" note="Across 2 active campaigns" change="+12%" />
        <Metric label="Positive replies" value="15" note="4 conversations to follow up" change="+3" />
        <Metric label="Meetings booked" value="3" note="2 this week" change="+1" />
        <Metric label="Spend this week" value="$6.72" note="Within your $10 daily limit" change="" />
      </section>

      <div className="overview-grid">
        <section className="panel panel-pad">
          <SectionHeading title="Agent workflow" href="/campaigns/demo" linkLabel="Open campaign" />
          <div className="workflow-list">
            {workflow.map((step, index) => (
              <div className="workflow-row" key={step.label}>
                <span className={`workflow-node${step.done ? " workflow-node-done" : ""}`} aria-hidden="true">
                  {step.done ? <Check size={12} strokeWidth={2.5} /> : index + 1}
                </span>
                <div className="workflow-copy"><strong>{step.label}</strong><small>{step.detail}</small></div>
                {step.current ? <Status tone="amber">Review</Status> : step.done ? <span className="muted-check" aria-label="Complete"><Check size={14} /></span> : null}
              </div>
            ))}
          </div>
        </section>

        <section className="panel panel-pad">
          <SectionHeading title="Next up" href="/replies" linkLabel="View inbox" />
          <div className="attention-list">
            <Attention icon={<Mail size={15} />} tone="amber" title="Review 4 email drafts" detail="Outreach waits for your approval." />
            <Attention icon={<MessageCircle size={15} />} title="Reply to Olivia Chen" detail="Asked about a product demo · 18 min ago" />
            <Attention icon={<CalendarCheck2 size={15} />} tone="green" title="Meeting with Harborview" detail="Thursday, 10:30 AM · Calendar invite sent" />
          </div>
        </section>
      </div>

      <section className="panel panel-pad" style={{ marginBottom: 15 }}>
        <SectionHeading title="Campaigns by buyer segment" href="/campaigns" linkLabel="All campaigns" />
        <div className="table-wrap">
          <table className="segment-table">
            <thead><tr><th>Buyer segment</th><th>Companies</th><th>Emails sent</th><th>Positive replies</th><th>Cost per hot lead</th><th>Momentum</th></tr></thead>
            <tbody>
              <tr><td>Independent clinics</td><td>248</td><td>126</td><td>12</td><td>$8.40</td><td><Status tone="green">Scaling</Status></td></tr>
              <tr><td>Regional health groups</td><td>73</td><td>42</td><td>3</td><td>$12.10</td><td><Status tone="blue">Learning</Status></td></tr>
              <tr><td>Healthcare consultants</td><td>96</td><td>0</td><td>—</td><td>—</td><td><Status>Draft</Status></td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-pad" style={{ paddingBottom: 10 }}><SectionHeading title="Recently added prospects" href="/leads" linkLabel="View all leads" /></div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Decision maker</th><th>Company</th><th>Buyer segment</th><th>Stage</th><th>Updated</th></tr></thead>
            <tbody>{leads.slice(0, 4).map((lead, index) => (
              <tr key={lead.id}>
                <td><div className="person-cell"><Avatar initials={lead.initials} tone={index % 2 ? "sky" : "sage"} size="sm" /><div><div className="person-name">{lead.name}</div><div className="person-role">{lead.title}</div></div></div></td>
                <td>{lead.company}</td><td>{lead.segment}</td><td><Status tone={lead.tone}>{lead.status}</Status></td><td>{index === 0 ? "12 min ago" : index === 1 ? "1 hour ago" : index === 2 ? "Today" : "Yesterday"}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function Metric({ label, value, note, change }: { label: string; value: string; note: string; change: string }) {
  return <div className="metric"><div className="metric-label">{label}</div><div className="metric-value-line"><strong className="metric-value">{value}</strong>{change ? <span className="metric-change"><ArrowUpRight size={12} />{change}</span> : null}</div><small className="metric-note">{note}</small></div>;
}

function Attention({ icon, tone, title, detail }: { icon: React.ReactNode; tone?: "amber" | "green"; title: string; detail: string }) {
  return <div className="attention-item"><span className={`attention-symbol${tone ? ` attention-symbol-${tone}` : ""}`}>{icon}</span><div><strong>{title}</strong><small>{detail}</small></div></div>;
}
