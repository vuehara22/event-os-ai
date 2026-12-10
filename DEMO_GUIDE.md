# Five-minute demo

1. **0:00–1:00 · Dashboard and catalogue.** Filter the dashboard by branch and find a chair in the catalogue. Select a date to inspect stock.
2. **1:00–2:00 · Inquiry to quote.** Enter a date in the inbox intake. Analyze the sample lead, save and open the draft, mark sent, approve in demo and confirm.
3. **2:00–3:00 · Execution.** Open the resulting event, assign staff and a vehicle, then advance picking, loading and delivery.
4. **3:00–4:00 · Return.** Open the seeded inspection. Enter 294 returned and 4 damaged from 300. Review the six missing items and the proposed charge in Approvals.
5. **4:00–5:00 · Owner view.** Ask Copilot for monthly revenue, follow the source link, then switch organizations. If styling is the audience's priority, replace a catalogue item in Stylist and convert the result to a quote.

Settings can restore the active organization's fictional data.

## Verification map

| Requested flow | Scope in this release |
| --- | --- |
| Consultation → quote | Browser test covers inbox intake, matching the catalog and saving a draft |
| Moodboard → quote → approval | Browser tests cover moodboard persistence and conversion; quote approval uses the common quote action |
| Quote → event → reservation | Browser tests cover conversion and rejection of an oversubscribed SKU |
| Event → assignment → picking | Browser test assigns staff and a vehicle and records quantities before advancing |
| Picking → load → delivery | Browser test checks stages and the simulated receipt |
| Return → inspection | Browser tests cover the return stage and close a seeded inspection |
| Loss → charge → approval | Browser test confirms six missing, four damaged and a simulated approval |
| Purchase → approval → receipt | Browser and domain tests cover receipt and idempotency; automatic critical-stock trigger is pending |
| Supplier email → comparison | Seeded supplier message links to procurement; automated supplier extraction and comparison are pending |
| Absence → coverage | Workspace records absence, lists suggested cover and filters assigned staff |
| Vehicle conflict → recommendation | Assignment validates same-date conflicts; optimization and route recommendations are pending |
| Event close → profitability | Financial view uses event revenue and costs, including recorded losses |
| Copilot → report | Browser test checks monthly revenue response and the module provides a source link |
| Branch and tenant change | Browser test checks consolidated branch view and independent demo tenants |
| Overlapping events | Browser and domain tests reject overbooking |
