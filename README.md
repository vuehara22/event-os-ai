# EventOS AI

**Beautiful events. Brilliantly managed.**

An interactive operating workspace for luxury event rentals and wedding production. Follow a consultation through quotation, inventory reservation, assignment, delivery, inspection, cost analysis and approval. Maison Fleur and Casa Lino are fictional organizations. The current demo needs no credentials, database or provider keys.

[Live demo](https://event-os-ai-luxury.vercel.app/demo/dashboard) · [Public repository](https://github.com/vuehara22/event-os-ai)

![EventOS AI landing](docs/screenshots/landing-1440.png)
![Maison Fleur executive workspace](docs/screenshots/dashboard-1440.png)

## Run and verify

Use Node.js 24. Run **npm ci** and **npm run dev**. Open the landing at **/** or the workspace at **/demo/dashboard**. Follow the [five-minute demo](DEMO_GUIDE.md).

Run **npm run lint**, **npm run typecheck**, **npm test** and **npm run build**. Install the Playwright browser with **npx playwright install chromium** and run **npm run test:e2e**. To target an existing server, set PLAYWRIGHT_BASE_URL. To use a system browser, set PLAYWRIGHT_CHROMIUM. Set CAPTURE_SCREENSHOTS=1 to regenerate the captures.

## Architecture and modules

Next.js App Router, React, strict TypeScript, Zod, Lucide, CSS, Node tests and Playwright. Static routes and first-party assets run on a standard Vercel deployment. React uses deterministic domain functions and a tenant-scoped browser store.

```mermaid
flowchart LR
  C[Inquiry or moodboard] --> Q[Editable quote]
  Q --> A[Demo approval]
  A --> I[Availability and reservation]
  I --> E[Event, team and picking]
  E --> R[Delivery and inspection]
  R --> G[Costs and human decision]
  I --- D[Browser state]
  R --- D
  D --> X[Executive Copilot]
```

| Workspace | Implemented demo behavior |
| --- | --- |
| Sales and styling | Inbox, lead stages, filtered catalogue, favourites, quote drafting and editing, print export, approval and conversion, saved moodboards |
| Operations | Date-window availability, calendar views, adjustments, picking and delivery stages, resource conflict checks, returns and quarantine |
| Management | Branch reporting, value and margin summaries, purchasing approval and receipt, damage charge proposals, audit |
| Intelligence | Deterministic quote intake and Copilot, simulated agents and guided workflows, local text search |

See [architecture](ARCHITECTURE.md), [security](SECURITY.md), [integrations](INTEGRATIONS.md), [deployment](DEPLOYMENT.md), [limitations and roadmap](PRODUCT_ROADMAP.md), [bilingual sales material](SALES_PLAYBOOK.md) and [asset credits](docs/ASSETS.md).

Created by [Valeria Uehara](https://valeriauehara.com), Independent AI Product Engineer. Application licensing is pending the owner's decision. Fonts and photos retain their own third-party terms.
