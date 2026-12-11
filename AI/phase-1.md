# Build SalesPilot AI – Phase 1

You are the Senior Full-Stack Engineer and Technical Lead for this project.

I want you to start implementing a production-minded, multi-tenant SaaS platform inspired by Explee (https://explee.com/).

The product consists of:
1. A Chrome Extension.
2. A Web Dashboard.
3. An AI-powered company research engine.
4. A secure backend API.
5. A multi-tenant PostgreSQL database.

Read `agent.md` and `README.md` first if they exist.

## 1. First inspect the project

Before writing code:
- Inspect the current directory and existing files.
- Check Node.js and npm versions.
- Identify existing dependencies and configurations.
- Review the project architecture.
- Do not overwrite existing working code.
- Create a concise implementation plan.

If the repository is empty, initialize the project using the agreed architecture.

## 2. Technology stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Chrome Extension Manifest V3
- WXT
- PostgreSQL
- Prisma ORM
- Better Auth
- OpenAI API
- Zod
- npm workspaces
- Docker Compose

Use compatible stable package versions and verify their installation.

## 3. Product design

Create a premium, professional B2B SaaS interface.

Brand: SalesPilot AI (temporary name).

Design guidelines:
- Primary color: #3858E9
- Background: #F8FAFC
- White cards
- Inter typography
- Lucide icons
- Clean sidebar navigation
- Consistent spacing and typography
- Responsive layouts
- Professional data tables
- Good loading, empty and error states

Avoid generic AI-generated dashboard designs.

## 4. Phase 1 development tasks

Build these features in order:

A. Project foundation
- Monorepo structure.
- Shared TypeScript package.
- Next.js dashboard.
- WXT Chrome Extension.
- Environment configuration.
- Docker development configuration.

B. Authentication
- User registration.
- User login and logout.
- Secure session management.
- Email verification architecture.

C. Multi-tenant SaaS
- Organization creation.
- User memberships.
- Workspace permissions.
- Organization-level data isolation.

D. Dashboard
- Overview page.
- Companies page.
- Leads page.
- Research page.
- Integrations page.
- Settings page.

E. Chrome Extension
- Manifest V3.
- React Side Panel.
- Website content extraction.
- Extension authentication.
- Secure one-time pairing flow.
- Save analyzed companies.

F. AI research
- OpenAI integration on backend only.
- Company analysis.
- Industry identification.
- Products and services.
- Target audience.
- Value proposition.
- Sales opportunities.
- Structured JSON validation with Zod.
- Store research reports in PostgreSQL.

G. Security
- Validate every API request.
- Enforce tenant isolation.
- Rate limit AI requests.
- Never expose API keys.
- Hash extension pairing codes and tokens.
- Implement extension token revocation.
- Avoid unrestricted website scraping.

## 5. Development workflow

Do not attempt to generate the entire application in one giant code dump.

Work in small milestones:

Milestone 1: Project foundation.
Milestone 2: Database and authentication.
Milestone 3: Dashboard UI.
Milestone 4: Chrome Extension.
Milestone 5: Extension authentication and pairing.
Milestone 6: AI research integration.
Milestone 7: End-to-end testing.

After each milestone:
- Run TypeScript checks.
- Run relevant tests.
- Run production builds.
- Fix errors before continuing.
- Update README.md.
- Report changed files and completed functionality.

Do not claim anything is working unless it has actually been tested.

## 6. Important instructions

- Do not skip database migrations.
- Do not use mock data as real AI output.
- Do not hardcode credentials.
- Do not introduce unnecessary microservices.
- Keep the initial infrastructure affordable.
- Ask me before purchasing paid services or deploying.
- Preserve existing project work.
- Make reasonable technical decisions without repeatedly asking unnecessary questions.

## 7. Phase 1 acceptance criteria

The following complete journey must work:

1. A customer registers.
2. A new organization/workspace is created.
3. The customer signs into the dashboard.
4. The customer installs the Chrome Extension locally.
5. The extension connects to the customer account.
6. The customer opens a business website.
7. The customer clicks Analyze Website.
8. AI generates a company research report.
9. The customer saves the company.
10. The company and research report appear in the dashboard.

Start by inspecting the project and implementing Milestone 1.

Continue through subsequent milestones without stopping for routine approvals. Stop and ask me only when a genuine external decision, credential, paid service, destructive operation or deployment approval is required.

At the end, provide:
- Completed features.
- Files created or modified.
- Commands to run locally.
- Tests and build results.
- Known issues.
- Next milestone.

Begin now.