# SalesPilot design system — Explee workflow direction

## Product model

SalesPilot should follow Explee’s autonomous outbound system. The customer starts with their own business website (or describes the business), and the agent turns that offer into prospective buyers and outreach. The customer’s company is the seller profile, never a prospect record.

The workflow is:

1. Learn the seller’s offer and market.
2. Explore competitors.
3. Define buyer segments / campaigns.
4. Find prospect companies.
5. Find decision makers.
6. Write personalized emails.
7. Send within the customer’s daily budget, handle replies, book meetings, and learn which segments work.

The reference separates its Outreach Agent and B2B Database products. The first prototype focuses on the agent journey while keeping company and lead lists available for inspection. Reference: [Explee homepage](https://explee.com/), [About](https://explee.com/about), [Pricing](https://explee.com/pricing).

## Visual direction

Mirror the reference’s product character: warm white canvas, near-black text, emerald actions and progress, soft grey surfaces, restrained borders, and direct copy. The app’s defining composition is an operational campaign workbench: a persistent left workflow, a wide central results list, and a right email review pane. Use compact tables for prospects and a clear stepper for agent work. Keep identity and evidence visible as the agent progresses.

Do not treat this as a generic account CRM. The business website is used to find buyers; the primary product objects are campaigns, buyer segments, prospect companies, decision makers, personalized emails, replies, and meetings.

## Tokens

| Token | Value | Role |
|---|---|---|
| Ink | `#111111` | Primary text |
| Muted | `#777777` | Secondary text |
| Canvas | `#F7F6F4` | Warm workspace background |
| Paper | `#FFFFFF` | Work surfaces |
| Soft grey | `#F1F1F0` | Quiet chips and selected rows |
| Line | `#E4E3E1` | Dividers |
| Emerald | `#0D9B68` | Primary actions, completion, progress |
| Emerald tint | `#E7F5EF` | Active/completed surfaces |
| Amber | `#A86B18` | Review required / budget caution |
| Red | `#C34F5D` | Errors and destructive actions |

## Type, spacing, and layout

- Interface type: Inter/system sans. Sentence case, compact labels, readable data rows.
- Type scale: page title 26/32 600; panel title 15/20 600; body 13/19 400; helper 11/16 400; large marketing-style headlines only on setup and empty states.
- Base spacing: 4 px rhythm (`4, 8, 12, 16, 20, 24, 32, 40, 48`).
- Workbench: 252 px workflow rail, flexible center table, 420 px email pane. Collapse email pane below 1100 px; stack columns on mobile.
- Sidebar/list/compose surfaces use white and soft grey, 1 px borders, 8–10 px radius. Shadows are reserved for overlays.
- Preserve source links, location, fit score, job title, email verification, and campaign status where those details affect prospect review.

## Component library

- **Brand mark:** grey pixel blocks plus one emerald pixel; use SalesPilot wordmark in this prototype.
- **Workspace selector:** seller profile and campaign context, separate from prospect records.
- **Campaign stepper:** six numbered workflow stages, check states for completed steps, strong current-step highlight, and explicit lock/next state.
- **Campaign segment chip:** segment name, size, selected state, fit context.
- **Prospect company row:** company identity, short description, country, size, traffic / source signal, fit and selection.
- **Decision maker row:** person, role, prospect company, verified email state, selected/queued state.
- **Email review pane:** recipient identity, editable subject/body, source-backed personalization cue, approve/send action.
- **Budget strip:** current daily cap, sent today, estimated remaining messages; warning before limits are reached.
- **Status pill:** short semantic label with restrained tint; color is never the sole status cue.
- **Result tabs:** Companies / People / Emails remain one campaign context.
- **Reply outcome:** hot lead, neutral, not interested, or meeting booked with a clear next action.
- **Extension panel:** recognize the seller’s own site, then start prospect discovery; never label the action “research this company.”

## Screen wireframes

### Overview

```text
┌ Seller / workspace ───┬ Overview ────────────────────────────────────┐
│ Overview              │ Campaign pulse                    [New campaign]
│ Campaigns             │ Sends today / replies / meetings / spend      │
│ Companies             │ ┌ Agent workflow ─────┐ ┌ Next actions ──────┐│
│ Leads                 │ │ stage + progress    │ │ approve, reply     ││
│ Replies               │ └─────────────────────┘ └────────────────────┘│
│ Database              │ Campaign performance by segment               │
└───────────────────────┴────────────────────────────────────────────────┘
```

### Campaign workbench (primary workflow surface)

```text
┌ Campaign steps ───────┬ Results: Companies / People / Emails ──────────┐
│ 1 Offer       ✓       │ Write emails     Segment: Event designers       │
│ 2 Competitors ✓       │ ┌ decision maker list ───┐ ┌ Email review ─────┐│
│ 3 Segments    ✓       │ │ name / role / account  │ │ To / subject     ││
│ 4 Companies   ✓       │ │ verified email        │ │ personalized body││
│ 5 People      ✓       │ │ selection state       │ │ source cue       ││
│ 6 Emails      ●       │ └───────────────────────┘ │ [Approve & send] ││
│ Seller profile        │                            └──────────────────┘│
│ Segment chips         │ Budget / daily send control                    │
└───────────────────────┴────────────────────────────────────────────────┘
```

### Companies

```text
┌ Workspace nav ───────┬ Prospect companies ────────────────────────────┐
│                      │ [Search] [Segment] [Country] [Size] [Fit]      │
│                      │ Company | Description | Location | Size | Fit  │
└──────────────────────┴─────────────────────────────────────────────────┘
```

### Leads

```text
┌ Workspace nav ───────┬ Decision makers ────────────────────────────────┐
│                      │ [Search] [Campaign] [Status] [Country]          │
│                      │ Person | Role | Prospect company | Email | Stage│
└──────────────────────┴─────────────────────────────────────────────────┘
```

### Chrome Side Panel

```text
┌ SalesPilot ───────────────┐
│ yourbusiness.com          │
│ Business offer recognized │
│ [Find potential customers]│
│ Buyer segments + size     │
│ Prospect company matches  │
│ Decision makers found     │
│ [Save prospects to Leads] │
└───────────────────────────┘
```

## Reference observations

- The homepage asks for the user’s website and promises buyer discovery and outreach, not a research report.
- The live workflow demo shows six steps ending in email composition, with Companies / People / Emails result tabs and a persistent workflow rail.
- The overall promise extends past prospecting into sending, reply handling, meeting booking, and learning campaign performance.
- The public pricing page separates an Outreach Agent from a B2B database product; Database / Segments Explorer should be a distinct navigation area if included.
- Messaging about price, lead counts, inbox rate, or expected outcomes must be product-approved before production; this prototype uses illustrative content only.

## Review status

This is a design prototype and a revised direction for review. The local demo uses illustrative data and click-through view switching only. Full dashboard and extension UI implementation remains gated on approval.
