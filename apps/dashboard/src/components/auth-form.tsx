"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ArrowRight, Building2, LockKeyhole } from "lucide-react";
import { authClient } from "@/lib/auth-client";

function slugify(value: string) {
  const base = value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 42) || "workspace";
  return `${base}-${crypto.randomUUID().slice(0, 8)}`;
}

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") ?? "").trim();
    const password = String(fields.get("password") ?? "");

    try {
      if (mode === "sign-up") {
        const name = String(fields.get("name") ?? "").trim();
        const workspaceName = String(fields.get("workspace") ?? "").trim();
        const signup = await authClient.signUp.email({ name, email, password });
        if (signup.error) throw new Error(signup.error.message ?? "Account creation failed.");
        const organization = await authClient.organization.create({ name: workspaceName, slug: slugify(workspaceName) });
        if (organization.error || !organization.data) throw new Error(organization.error?.message ?? "Your account was created, but workspace setup did not finish. Sign in to try again.");
        const active = await authClient.organization.setActive({ organizationId: organization.data.id });
        if (active.error) throw new Error(active.error.message ?? "Workspace setup did not finish.");
      } else {
        const signin = await authClient.signIn.email({ email, password });
        if (signin.error) throw new Error(signin.error.message ?? "Sign in failed.");
        const organizations = await authClient.organization.list();
        if (organizations.error) throw new Error(organizations.error.message ?? "Could not load your workspaces.");
        const firstOrganization = organizations.data?.[0];
        if (firstOrganization) {
          const active = await authClient.organization.setActive({ organizationId: firstOrganization.id });
          if (active.error) throw new Error(active.error.message ?? "Could not select your workspace.");
        }
      }
      router.replace("/database");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Authentication could not be completed.");
    } finally {
      setPending(false);
    }
  }

  return <main className="auth-page">
    <Link href="/" className="brand auth-brand" aria-label="SalesPilot home">
      <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /><i /></span><span>SalesPilot</span><span className="brand-beta">AI</span>
    </Link>
    <section className="auth-card">
      <span className="auth-icon">{mode === "sign-up" ? <Building2 size={19} /> : <LockKeyhole size={18} />}</span>
      <h1>{mode === "sign-up" ? "Create your workspace" : "Welcome back"}</h1>
      <p>{mode === "sign-up" ? "Start building a prospect catalog with your team." : "Sign in to search and save SalesPilot prospects."}</p>
      <form className="auth-form" onSubmit={submit}>
        {mode === "sign-up" ? <>
          <label className="field-label">Your name<input className="text-input" name="name" autoComplete="name" required maxLength={100} /></label>
          <label className="field-label">Workspace name<input className="text-input" name="workspace" autoComplete="organization" required maxLength={80} /></label>
        </> : null}
        <label className="field-label">Work email<input className="text-input" name="email" type="email" autoComplete="email" required maxLength={320} /></label>
        <label className="field-label">Password<input className="text-input" name="password" type="password" autoComplete={mode === "sign-up" ? "new-password" : "current-password"} required minLength={12} maxLength={128} /></label>
        {error ? <p className="auth-error" role="alert">{error}</p> : null}
        <button className="button button-primary auth-submit" type="submit" disabled={pending}>{pending ? "Please wait…" : mode === "sign-up" ? "Create workspace" : "Sign in"}<ArrowRight size={15} /></button>
      </form>
      <div className="auth-switch">{mode === "sign-up" ? <>Already have a workspace? <Link href="/sign-in">Sign in</Link></> : <>New to SalesPilot? <Link href="/sign-up">Create a workspace</Link></>}</div>
    </section>
  </main>;
}
