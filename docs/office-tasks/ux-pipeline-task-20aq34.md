Acceptance baseline UX for pipeline acceptance (scope: what clients see, not how it's built).
- Criteria are a typed binary checklist: one falsifiable claim per item, met: true/false, metBy[], optional evidence.
- No partial credit or prose verdicts; a project is done only when every criterion is met, evidenced, and all metBy tasks are done.
- Acceptance is two separate acts: QA verifies each criterion against evidence (marks met/unmet); Product Owner accepts or requests changes.
- The verifier never signs acceptance; the delivery role and the accepting role are always different (P7).
- Only Product Owner or client may accept (P8); owner ratification is reserved for changes to scope, budget, or accepted risk.
- A delivery meeting its checklist unchanged in scope and budget is PO-accepted and reported as a digest item, not an authority interrupt.
- Owner-facing ratification surfaces as one authority item plus a digest line; no dedicated acceptance screen is built (D1/D3 cut).
- Owner tasks stay read-only in the UI: resolution happens through the ratification authority item, not routine UI edits.
- Board UI is a read-only surface: stage lane, criteria checklist, and deliverables scoped to the selected project (D2).