# SalesPilot AI — Overall Project Checklist

Use this file as the source of truth for project progress. Check an item only when the implementation exists and its stated validation has passed. A configured interface or generated migration is not the same as a working end-to-end feature.

## Product and design

- [x] Research Explee's current product and workflow.
- [x] Clarify that the customer's own website describes what they sell; it is not the prospect being researched.
- [x] Confirm two prospect discovery paths: SalesPilot's own shared catalog and website-based buyer matching. Campaigns can combine them.
- [x] Draft visual direction, tokens, typography/spacing, components, wireframes, and Overview / Companies / Leads / extension concepts in [`DESIGN-SYSTEM.md`](../DESIGN-SYSTEM.md).
- [ ] Update the design prototype to make database search and website-based matching equally clear.
- [x] Create a click-through design prototype at [`design-review.html`](../design-review.html).
- [x] Review the rendered desktop dashboard and capture the Overview screen after design approval.
- [x] Get design direction approval before implementing dashboard or extension UI.
- [ ] Confirm final product name/brand; SalesPilot AI is temporary.

## Phase 1 — Foundation

**Status: Partial. The monorepo foundation exists; the Phase 1 customer journey is not implemented.**

- [x] Initialize npm workspaces for dashboard, extension, and shared package.
- [x] Add Next.js, TypeScript, Tailwind/PostCSS, WXT, environment examples, and Docker Compose configuration.
- [x] Add `.gitignore`, `.nvmrc`, and initialize the Git repository.
- [x] TypeScript checks pass across the current workspaces.
- [x] Create the dashboard application shell and initial product pages (preview data only; see Phase 3).
- [x] Create and load a WXT extension entrypoint and Manifest V3 build.
- [x] Add sign-up / sign-in screens and workspace creation/activation onboarding.
- [ ] Complete acceptance journey: register → workspace → dashboard → extension pairing → analyze business website → save result → view result in dashboard.

## Phase 2 — Database and authentication

**Status: Partial. Schema is applied to local PostgreSQL; sign-up, sign-in, logout, and cross-tenant catalog isolation have been verified. Live agent discovery and campaign persistence remain.**

- [x] Define Prisma models for Better Auth, organizations, memberships, invitations, prospect companies/people, source evidence, discovery runs, workspace saves, campaigns, segments, and campaign prospects.
- [x] Deduplicate prospect companies by normalized domain and contacts by normalized email/profile within each company.
- [x] Gate cross-workspace catalog visibility on explicit source-evidence approval.
- [x] Add authenticated catalog search and idempotent workspace-save API routes.
- [x] Represent database, website, and combined discovery modes.
- [x] Generate the initial PostgreSQL migration SQL.
- [x] Configure Better Auth email/password and organization plugin.
- [x] Add auth API route and client configuration.
- [x] Add server helpers that verify organization membership and admin role.
- [x] Add shared Zod schemas for campaign input and prospect search filters.
- [x] Start local PostgreSQL 17 and apply the migration with `npm run db:migrate`.
- [x] Verify registration, login/session creation, and organization creation against PostgreSQL.
- [x] Verify sign-out invalidates its session and a second account cannot read another workspace through Better Auth (403).
- [x] Verify prospect search/save isolation with two signed-in workspaces: private records stay private; approved shared records are searchable and savable.
- [ ] Verify campaign tenant isolation when campaign APIs are implemented.
- [ ] Configure email delivery and verification before enabling production sign-up, password reset, or invitations. Production sign-up is currently disabled.
- [ ] Connect an authorized discovery source for the SalesPilot research agent. SalesPilot will own the prospect catalog; external services, if used for discovery, are inputs only and must not supply a third-party prospect database.

## Phase 3 — Dashboard UI

**Status: Partial. Design is approved; the Prospect database, Companies, and Leads pages now read and save against SalesPilot's workspace-scoped catalog. Agent discovery and campaign actions remain incomplete.**

- [x] Build the approved app shell, navigation, and responsive layout.
- [x] Build Overview with campaign activity, positive replies, meetings, and next actions (example metrics).
- [x] Connect Companies to the active workspace's saved catalog records with search, industry filtering, source evidence, sharing scope, and empty/access states.
- [x] Connect Leads to the active workspace's saved people with search, company, email status, source evidence, sharing scope, and empty/access states.
- [x] Make campaign setup describe catalog-first discovery with automatic public-source research; users provide business context instead of choosing where prospects come from (preview interactions only).
- [x] Add loading, error, permission, and empty states for catalog search and saves.
- [x] Review rendered desktop screens against the approved direction and capture the Overview, Companies, Leads, Prospect database, campaign setup/workbench, and Replies views in [`screenshots/`](../screenshots/).
- [ ] Review the updated catalog-backed database, Companies, and Leads at desktop and narrow viewports and capture screenshots. Prior preview screenshots predate these connected screens.
- [x] Verify dashboard routes return HTTP 200 in the running local app.
- [x] Implement workspace-gated search against SalesPilot's own prospect catalog and idempotent save-to-workspace endpoints; source ingestion enforces deduplication and requires explicit evidence approval for shared visibility.
- [ ] Connect the research agent to authorized discovery sources, check the catalog first, and ingest new sourced records automatically.
- [ ] Implement campaign persistence and email approval/sending.
- [ ] Verify smaller viewport and keyboard-only behavior in browser.

## Phase 4 — Chrome Extension

**Status: Partial. The Manifest V3 side panel loads and opens in Chrome; live prospect discovery, saving, pairing, and confirmation that the latest build reads the current site context remain.**

- [x] Implement the approved Side Panel prospect discovery UI for website matching and database search paths.
- [x] Add a minimum-permission Manifest V3 configuration and side panel/background entrypoints (`sidePanel`, `activeTab`).
- [x] Build and load the unpacked extension in Chrome; opening the Side Panel is verified.
- [ ] Verify the updated toolbar action passes the active website into the Side Panel.
- [ ] Support database prospect discovery and business-website matching.
- [ ] Add authorized page-content extraction with bounded inputs and SSRF protections on server fetches.
- [ ] Save selected prospects to the signed-in workspace.

## Phase 5 — Secure extension pairing

- [ ] Implement one-time pairing code creation and expiration.
- [ ] Hash pairing codes and extension tokens at rest.
- [ ] Bind paired extension to the signed-in user/workspace.
- [ ] Add revocation and rotation flows.
- [ ] Verify unauthorized, expired, replayed, and revoked pairing attempts fail.

## Phase 6 — AI and research integration

- [ ] Confirm AI provider and required model/configuration.
- [ ] Implement server-only provider integration; do not expose keys in dashboard or extension bundles.
- [ ] Validate business website URLs and prevent requests to private/internal network destinations.
- [ ] Generate structured seller profile and buyer hypotheses with Zod validation.
- [ ] Use provider/database sources to find prospect companies and decision makers; preserve source attribution.
- [ ] Save generated research and prospect matches with organization-level access controls.
- [ ] Add rate limits, timeouts, retries, cost controls, and failure states.

## Phase 7 — End-to-end quality and release

- [ ] Add authentication, tenant-isolation, extension-pairing, and prospect-discovery tests.
- [ ] Run full TypeScript checks, all tests, security audit, dashboard production build, and extension production build.
- [ ] Verify the whole user journey with a real PostgreSQL database and authorized prospect source.
- [ ] Review browser rendering, keyboard access, responsive behavior, and error/loading states.
- [ ] Document production environment variables and migration/recovery procedures.
- [ ] Deploy only after the user approves the target environment and release.

## Current validation snapshot

- TypeScript: **passed** across all current workspaces.
- Prisma schema validation/client generation: **passed**.
- Dashboard production build: **passed** (`npm run build --workspace @salespilot/dashboard`).
- `npm audit`: **0 vulnerabilities** at last run.
- Full monorepo production build: **passed** (dashboard and Chrome MV3 extension).
- Chrome extension output: **built** to `apps/extension/.output/chrome-mv3` and loaded in Chrome; the Side Panel opens, while current-site context verification remains pending for the latest build.
- Local PostgreSQL 17: **running** on `127.0.0.1:5432`; SCRAM password authentication is configured. Initial migration applied and Prisma Client generated.
- Better Auth: **verified locally** for email/password sign-up, sign-in/session creation, organization creation, sign-out/session invalidation, and denial of a cross-tenant organization read (403). Prospect search/save APIs also passed a two-workspace isolation smoke check.
- Prospect system: SalesPilot-owned catalog, evidence and discovery-run tables, normalized company/contact deduplication, server-side ingestion, workspace-gated search/save APIs, and sign-up/workspace onboarding screens are implemented. Private records and evidence stay within the owning workspace; shared visibility requires explicit approval. Live discovery, sign-out UI, active workspace display, and campaigns remain.
- Dashboard dev server: running on `http://localhost:3000` (HTTP 200 for the implemented routes).
- Dashboard routes `/`, `/companies`, `/leads`, `/database`, `/campaigns`, `/campaigns/new`, `/campaigns/demo`, and `/replies`: **HTTP 200**.
- Dashboard Overview screenshot: [`screenshots/overview.png`](../screenshots/overview.png).
- Design prototype server: `http://localhost:4173/design-review.html` returned 200 at last check.

## Decisions / access still needed

- [ ] Choose and configure an authorized research source for SalesPilot's agent. Explee is a product/workflow reference only; no Explee API key will be used.
- [ ] Select email delivery provider for verification, password resets, and workspace invites.
- [ ] Confirm final product name/brand.
- [x] Review and approve the updated database-plus-website prospecting design before UI implementation.
