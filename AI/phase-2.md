# Phase 2 — SalesPilot prospect catalog and authentication

## Scope

SalesPilot owns its prospect catalog. Research starts by searching that catalog; when no suitable records exist, the SalesPilot agent will discover prospects from configured sources, attach evidence, and add them to the catalog. Explicitly approved records can be reused across workspaces. Each customer's saved prospects, notes, campaigns, and activity remain workspace-scoped.

## Delivered

- PostgreSQL Prisma schema for Better Auth, organizations, memberships, the prospect catalog, evidence, discovery runs, workspace saves, campaigns, and campaign prospects.
- Canonical company-domain deduplication and within-company contact deduplication by normalized email or profile URL.
- Server-side catalog ingestion that preserves known data, adds source evidence, saves discoveries to the requesting workspace, and marks records shared only when evidence explicitly approves it.
- Authenticated `GET /api/prospects/search` endpoint for companies and people. Results are limited to approved shared records plus private records saved in the active workspace; private evidence stays in its owning workspace.
- Authenticated, idempotent `POST /api/prospects/saves` endpoint. Private records from another workspace cannot be saved by guessing an ID.
- Prospect database UI wired to catalog search and workspace saves, with loading, empty, and error states.
- Companies and Leads dashboard pages wired to the active workspace's saved catalog records, with evidence visibility scoped to approved shared evidence or the owning workspace.
- Prisma migrations applied to local PostgreSQL and generated Prisma Client.
- Better Auth email/password and organization configuration, auth routes, and membership guards.

## Security and operations

- Password length is 12–128 characters. Production requests require a 32-character auth secret and HTTPS auth/trusted origins.
- Public signup is disabled in production until email verification delivery is configured. Local development signup remains enabled.
- External discovery credentials must remain server-only. The app does not use an Explee API key or third-party prospect database.
- Catalog records and unapproved evidence are workspace-owned and deduplicated within that workspace. A researcher must provide reviewed evidence with `sharingApproved: true` before records become globally shared.
- Source evidence is stored separately, with observed time, source URL, confidence, and sharing approval. Workspace saves and campaign events are not included in shared records.

## Validation results

- Prisma schema validation and client generation: passed.
- Local PostgreSQL 17 migrations: applied successfully.
- TypeScript checks across all workspaces: passed after current catalog implementation.
- Full monorepo production build: passed after current catalog implementation.
- `npm audit`: 0 vulnerabilities at last check.

## Remaining work

1. Connect a research agent to approved discovery sources. No live crawler/search provider is configured, so new prospects cannot yet be discovered automatically.
2. Add record corrections, suppression/removal, freshness refresh, and source-policy administration.
3. Configure transactional email before enabling production sign-up, verification, password resets, or invitations.
