# SalesPilot AI — Overall Project Checklist

Use this file as the source of truth for project progress. Check an item only when the implementation exists and its stated validation has passed. A configured interface or generated migration is not the same as a working end-to-end feature.

## Product and design

- [x] Research Explee's current product and workflow.
- [x] Clarify that the customer's own website describes what they sell; it is not the prospect being researched.
- [x] Confirm two prospect discovery paths: Explee's existing company/contact database and website-based buyer matching. Campaigns can combine them.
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
- [ ] Create a WXT extension entrypoint and loadable Manifest V3 build.
- [ ] Add sign-up / sign-in screens and complete the customer onboarding flow.
- [ ] Complete acceptance journey: register → workspace → dashboard → extension pairing → analyze business website → save result → view result in dashboard.

## Phase 2 — Database and authentication

**Status: Partial. Schema is applied to local PostgreSQL; sign-up, sign-in, logout, and a cross-tenant organization-read denial have been verified. A workspace-gated prospect search route exists, but live provider access and persistence-level tenant checks remain.**

- [x] Define Prisma models for Better Auth, organizations, memberships, invitations, shared companies/people, workspace saves, campaigns, segments, and campaign prospects.
- [x] Represent database, website, and combined discovery modes.
- [x] Generate the initial PostgreSQL migration SQL.
- [x] Configure Better Auth email/password and organization plugin.
- [x] Add auth API route and client configuration.
- [x] Add server helpers that verify organization membership and admin role.
- [x] Add shared Zod schemas for campaign input and prospect search filters.
- [x] Start local PostgreSQL 17 and apply the migration with `npm run db:migrate`.
- [x] Verify registration, login/session creation, and organization creation against PostgreSQL.
- [x] Verify sign-out invalidates its session and a second account cannot read another workspace through Better Auth (403).
- [ ] Verify tenant isolation for persisted prospect saves and campaigns when their application APIs are implemented.
- [ ] Configure email delivery and verification before enabling production sign-up, password reset, or invitations. Production sign-up is currently disabled.
- [ ] Add and validate an authorized Explee API key, then run a live prospect search. The server-only company-search endpoint is implemented, workspace-gated, and capped at the first 10 results without enrichment; the schema and endpoint do not provide data until the key is configured.

## Phase 3 — Dashboard UI

**Status: Partial. Design is approved and the preview dashboard routes render. Live prospect data and campaign actions remain blocked on integrations and persistence.**

- [x] Build the approved app shell, navigation, and responsive layout.
- [x] Build Overview with campaign activity, positive replies, meetings, and next actions (example metrics).
- [ ] Build Companies with database search, filters, fit, source, and persistent save actions. Current view filters saved example accounts; persistence is not connected.
- [x] Build Leads with decision makers, roles, company, example email status, and campaign stage.
- [x] Build campaign setup and workbench for database, website, and combined discovery (preview interactions only).
- [ ] Add production loading, error, and permission states for database/API-backed operations.
- [x] Review rendered desktop screens against the approved direction and capture the Overview, Companies, Leads, Prospect database, campaign setup/workbench, and Replies views in [`screenshots/`](../screenshots/).
- [x] Review the Prospect database at a narrow viewport and capture [`mobile-database.png`](../screenshots/mobile-database.png). The results table is horizontally scrollable on narrow screens.
- [x] Verify dashboard routes return HTTP 200 in the running local app.
- [ ] Implement live prospect search, save-to-workspace, campaign persistence, and email approval/sending.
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
- Better Auth: **verified locally** for email/password sign-up, sign-in/session creation, organization creation, sign-out/session invalidation, and denial of a cross-tenant organization read (403). Application data APIs do not exist yet for deeper isolation checks.
- Prospect source: **server-side Explee company-search endpoint implemented** at `/api/prospects/search/companies`; requires authenticated active workspace membership, limits request definition length, uses a fixed provider URL and 30s timeout, strips upstream data to an explicit company schema, and maps provider quota/credit errors safely. Not live-verified because `EXPLEE_API_KEY` is not configured; provider requires a positive balance even within its free result allowance.
- Prospect search access check: **unauthenticated POST returned HTTP 401** before provider access; dashboard returned HTTP 200 while dev server was running.
- Dashboard dev server: running on `http://localhost:3000` (HTTP 200 for the implemented routes).
- Dashboard routes `/`, `/companies`, `/leads`, `/database`, `/campaigns`, `/campaigns/new`, `/campaigns/demo`, and `/replies`: **HTTP 200**.
- Dashboard Overview screenshot: [`screenshots/overview.png`](../screenshots/overview.png).
- Design prototype server: `http://localhost:4173/design-review.html` returned 200 at last check.

## Decisions / access still needed

- [ ] Provide authorized Explee database/API access or confirm the licensed prospect-data provider.
- [ ] Select email delivery provider for verification, password resets, and workspace invites.
- [ ] Confirm final product name/brand.
- [x] Review and approve the updated database-plus-website prospecting design before UI implementation.
