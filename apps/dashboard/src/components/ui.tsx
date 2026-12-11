import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, CircleHelp } from "lucide-react";

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="page-header">
      <div>
        {eyebrow ? <div className="page-eyebrow">{eyebrow}</div> : null}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions ? <div className="page-actions">{actions}</div> : null}
    </div>
  );
}

export function ButtonLink({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "secondary" | "quiet" }) {
  return <Link className={`button button-${variant}`} href={href}>{children}</Link>;
}

export function Button({ children, onClick, variant = "secondary", type = "button", disabled = false }: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "quiet";
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return <button className={`button button-${variant}`} onClick={onClick} type={type} disabled={disabled}>{children}</button>;
}

export function Status({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "green" | "amber" | "red" | "blue" }) {
  return <span className={`status status-${tone}`}><span className="status-dot" />{children}</span>;
}

export function DemoHint({ children }: { children: ReactNode }) {
  return <div className="demo-hint"><CircleHelp size={15} aria-hidden="true" />{children}</div>;
}

export function SectionHeading({ title, href, linkLabel }: { title: string; href?: string; linkLabel?: string }) {
  return <div className="section-heading"><h2>{title}</h2>{href && linkLabel ? <Link href={href}>{linkLabel}<ArrowRight size={14} /></Link> : null}</div>;
}

export function Avatar({ initials, tone = "sage", size = "md" }: { initials: string; tone?: string; size?: "sm" | "md" }) {
  return <span className={`avatar avatar-${tone} avatar-${size}`} aria-hidden="true">{initials}</span>;
}
