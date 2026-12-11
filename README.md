# SalesPilot AI

A modular monorepo for the SalesPilot outbound prospecting product. The approved design system and review prototype are in `DESIGN-SYSTEM.md` and `design-review.html`. The dashboard preview includes Overview, Companies, Leads, prospect database search, campaign setup/workbench, and Replies screens.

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

`EXPLEE_API_KEY` is used only by the server-side company search route. The endpoint requires an authenticated user with active workspace membership and is fixed to page 1, 10 results, and no enrichment criteria. This keeps requests within Explee's 10-result free zone without pagination, but the provider still requires a positive credit balance and may enforce free-search quotas. Do not prefix provider keys with `NEXT_PUBLIC_` or expose them in dashboard or extension bundles.

`POST /api/prospects/search/companies` accepts `{ "definition": "..." }`. Live searches remain unavailable until an authorized Explee API key is configured. See [Explee's API docs](https://api.explee.com/public/api/docs) and [API key settings](https://explee.com/app-auto-gtm/api-keys).

## Phase 2: database and authentication

- Better Auth email/password routes are mounted at `/api/auth/*`.
- Better Auth organizations and memberships define workspace access.
- `requireOrganizationMember` and `requireOrganizationAdmin` enforce membership before tenant-scoped server work.
- Shared prospect company/person records are separate from organization-owned saves and campaigns.
- Campaigns explicitly support database, website, or combined prospect discovery.
- No prospect records are seeded or represented as live Explee data. Connecting a licensed Explee prospect source/API remains a separate integration step.
- New production signups stay disabled and verification is required until an email delivery provider is configured. Local development keeps sign-up enabled.
- The local database migration has been applied on this development machine. `.env.local` contains a machine-local PostgreSQL URL and generated development auth secret; it is ignored by Git.
