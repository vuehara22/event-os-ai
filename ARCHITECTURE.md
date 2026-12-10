# Architecture

The App Router serves static marketing pages and a fixed demo route list. Unknown routes produce a 404. Browser persistence is scoped to fictional organizations and Settings resets the active organization's changes and moodboards.

The TypeScript domain validates date windows, sums quantities by SKU, computes peak simultaneous use and checks capacity before conversion. The default window starts one day before an event and ends two days after. Unresolved overdue operational assets remain blocked. Damages and losses stay unavailable. Money is stored in integer cents and rounds percentage adjustments at the boundary. Audit entries record major changes.

The deterministic dispatcher invokes bounded read operations on the active dataset. Pattern-based quote intake uses catalog identifiers, prices and availability. Ambiguous requests require an explicit date and quantity.

## Connected design

Introduce authenticated server repositories and PostgreSQL migrations. Use composite tenant foreign keys, row-level security and membership checks. Lock affected SKUs in stable order and validate capacity in the same transaction that creates the event. Store idempotency keys, unique conversion constraints, approvals and outbox events. Run provider effects in durable jobs. Give a future model access only to typed, allowlisted tools with limits and trace IDs.
