# Phase 2 — Database and authentication

## Scope

Prepare the backend foundation for multi-tenant prospect discovery. The Explee-inspired workflow needs two prospect sources: the shared company/contact inventory and website-based matching from the customer's own business profile. A campaign can use either source or both.

## Delivered

- PostgreSQL Prisma schema and initial SQL migration for Better Auth, organizations, memberships, and invitations.
- Shared company and decision-maker records, with workspace-scoped saves.
- Campaigns, buyer segments, and campaign prospect records. Composite foreign keys keep saved rows and campaign records attached to the correct member, organization, campaign, company, person, and segment.
- Explicit `DATABASE`, `WEBSITE`, and `COMBINED` campaign discovery modes.
- Better Auth email/password server configuration, organization plugin, Next.js route handlers, and browser auth client.
- Organization membership and admin guards for server-side tenant access.
- Shared Zod validation for campaign creation and prospect search filters.
- Local auth secret generated in ignored `.env.local`; it was not printed or committed.

## Security and operations

- Prisma is 7.10.1 with the PostgreSQL driver adapter. Better Auth is 1.7.30.
- Password length is 12–128 characters. Production requests require a 32-character auth secret and HTTPS auth/trusted origins.
- Public signup is disabled in production until email verification delivery is configured. Local development signup remains enabled.
- Global prospect data is separate from tenant-owned saves and campaigns. Application queries must call the organization guard before accessing tenant-owned records.
- No prospect rows are seeded or represented as real Explee data. This schema is ready for an authorized data integration; it does not provide Explee database access by itself.

## Validation results

- Prisma schema validation: passed.
- Prisma Client generation: passed.
- TypeScript checks across all workspaces: passed.
- Dashboard production build: passed.
- `npm audit`: 0 vulnerabilities after updating Zod and overriding the vulnerable Prisma CLI transitive `effect` dependency to its patched 3.22.6 release.
- Migration SQL generated from an empty PostgreSQL schema. It could not be applied locally because this machine has no Docker CLI and nothing is listening on PostgreSQL port 5432.

## Remaining blockers

1. Start a local PostgreSQL server and run `npm run db:migrate` to apply and verify the migration end to end.
2. Configure a transactional email provider before enabling production signup, verification, password reset, or workspace invitations.
3. Provide an authorized Explee prospect database API or other licensed source to populate and search the shared inventory.
4. The full monorepo production build still stops at the WXT extension because the extension entrypoints are intentionally pending design approval. Dashboard production build succeeds.
