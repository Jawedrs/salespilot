# SalesPilot AI

A modular monorepo for the SalesPilot outbound prospecting product. The approved design system and review prototype are in `DESIGN-SYSTEM.md` and `design-review.html`. Overview, Companies, Leads, campaign, and Replies remain preview screens; the Prospect database now searches SalesPilot's own PostgreSQL catalog and saves visible records to an authenticated workspace.

Project progress and pending work are tracked in [`AI/project-checklist.md`](AI/project-checklist.md).

## Workspace foundation

- `apps/dashboard`: Next.js App Router package
- `apps/extension`: WXT Manifest V3 package
- `packages/shared`: shared TypeScript package
- PostgreSQL 17 local service via Docker Compose

## Local setup

1. Install Node.js 22.12+ and npm 10.9+.
2. Copy `.env.example` to `.env.local`, set a random `BETTER_AUTH_SECRET` (at least 32 characters), then add local credentials. Keep `.env.local` private.
3. Run `npm install`.
4. Start PostgreSQL 17 with `docker compose up -d postgres` (or use a local PostgreSQL 17 server).
5. Generate the Prisma client with `npm run db:generate`.
6. Apply the schema locally with `npm run db:migrate`.
7. Start the dashboard with `npm run dev:dashboard`.

`GET /api/prospects/search?q=...&type=companies|people` searches SalesPilot's own prospect catalog. `POST /api/prospects/saves` saves a visible company or person to the active workspace. Both require an authenticated workspace member. The server-only catalog ingestion service deduplicates companies by normalized domain and contacts within a company by normalized email or profile URL. Evidence must explicitly approve sharing before a record becomes visible across workspaces. API credentials for future research connectors must remain server-side and must never be included in dashboard or extension bundles.

## Phase 2: database and authentication

- Better Auth email/password routes are mounted at `/api/auth/*`.
- Better Auth organizations and memberships define workspace access.
- `requireOrganizationMember` and `requireOrganizationAdmin` enforce membership before tenant-scoped server work.
- SalesPilot owns the shared prospect company/person catalog; source evidence is stored with each record, while organization-owned saves and campaigns stay separate.
- Campaigns explicitly support database, website, or combined prospect discovery.
- The prospect catalog is owned by SalesPilot. Shared visibility is gated by explicit source approval; workspace saves and campaign activity are tenant-scoped. No demo records are presented as live prospect data.
- New production signups stay disabled and verification is required until an email delivery provider is configured. Local development keeps sign-up enabled.
- The local database migration has been applied on this development machine. `.env.local` contains a machine-local PostgreSQL URL and generated development auth secret; it is ignored by Git.
