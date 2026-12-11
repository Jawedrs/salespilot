"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  Activity, Building2, ChevronDown, Command, Database, Inbox, LayoutDashboard,
  LifeBuoy, Menu, Plus, Search, Users, X,
} from "lucide-react";
import type { ReactNode } from "react";

const primaryNavigation = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Campaigns", href: "/campaigns", icon: Activity },
  { label: "Companies", href: "/companies", icon: Building2 },
  { label: "Leads", href: "/leads", icon: Users },
  { label: "Replies", href: "/replies", icon: Inbox, count: "4" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname === "/sign-in" || pathname === "/sign-up") {
    return <div className="auth-layout">{children}</div>;
  }

  const navLinks = (
    <>
      <div className="nav-section-label">Workspace</div>
      {primaryNavigation.map(({ label, href, icon: Icon, count }) => (
        <Link key={href} href={href} className={`nav-link${isActive(pathname, href) ? " nav-link-active" : ""}`} aria-current={isActive(pathname, href) ? "page" : undefined} onClick={() => setMobileOpen(false)}>
          <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
          <span>{label}</span>
          {count ? <span className="nav-count">{count}</span> : null}
        </Link>
      ))}
      <div className="nav-section-label nav-section-spaced">Prospecting</div>
      <Link href="/database" className={`nav-link${isActive(pathname, "/database") ? " nav-link-active" : ""}`} aria-current={isActive(pathname, "/database") ? "page" : undefined} onClick={() => setMobileOpen(false)}>
        <Database size={17} strokeWidth={1.8} aria-hidden="true" /><span>Prospect database</span>
      </Link>
      <Link href="/campaigns/new" className="nav-link nav-link-create" onClick={() => setMobileOpen(false)}>
        <Plus size={17} strokeWidth={1.8} aria-hidden="true" /><span>New campaign</span>
      </Link>
    </>
  );

  return (
    <div className="app-shell">
      <aside className={`sidebar${mobileOpen ? " sidebar-open" : ""}`} aria-label="Main navigation">
        <Link href="/" className="brand" aria-label="SalesPilot home">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /><i /></span>
          <span>SalesPilot</span>
          <span className="brand-beta">AI</span>
        </Link>
        <button className="workspace-picker" type="button">
          <span className="workspace-monogram">N</span>
          <span className="workspace-copy"><strong>Northstar Labs</strong><small>Preview workspace</small></span>
          <ChevronDown size={15} aria-hidden="true" />
        </button>
        <nav className="sidebar-nav">{navLinks}</nav>
        <div className="sidebar-bottom">
          <div className="usage-card">
            <div className="usage-top"><span>Daily email budget</span><span>Preview</span></div>
            <div className="usage-value"><strong>38</strong><span>of 100 sent</span></div>
            <div className="usage-track"><span /></div>
            <small>Sample campaign activity</small>
          </div>
          <Link href="/replies" className="nav-link sidebar-help"><LifeBuoy size={17} /><span>Help & feedback</span></Link>
        </div>
      </aside>
      {mobileOpen ? <button className="sidebar-backdrop" type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)} /> : null}
      <div className="main-column">
        <header className="topbar">
          <button type="button" className="mobile-menu-button" aria-label={mobileOpen ? "Close menu" : "Open menu"} onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <form action="/database" className="global-search" role="search">
            <Search size={16} aria-hidden="true" />
            <input type="search" name="q" placeholder="Search companies, people, campaigns" aria-label="Search the workspace" />
            <kbd><Command size={12} /> K</kbd>
          </form>
          <div className="topbar-spacer" />
          <div className="topbar-context"><span className="context-dot" />Preview mode</div>
          {session ? <button className="topbar-auth-link" type="button" onClick={async () => { await authClient.signOut(); router.replace("/sign-in"); router.refresh(); }}>Sign out</button> : <Link className="topbar-auth-link" href="/sign-in">Sign in</Link>}
        </header>
        <div className="preview-banner">
          <span className="preview-label"><span className="preview-mark" />Sample workspace</span>
          <span className="preview-copy">Workspace screens are in preview · prospect catalog is connected, research sources are pending</span>
          <Link href="/database">Explore prospect database <Database size={14} /></Link>
        </div>
        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}
