<!-- office:board-history-record -->
# Foundry Income Discussion — Planning Report

**Task:** `task_crzvy4` "Foundry income discussion: how tech contributes to revenue"  
**Phase:** Planning  
**Status:** Planning only (no income committed)  
**Date:** 2026-12-06

## 1. Purpose

Define how Foundry (the tech/delivery office) can contribute to revenue, and report back options for owner decision. This is a planning frame, not a commitment.

## 2. Context (from existing docs)

- Foundry is the tech office (port 9012) led for delivery by Kael; it owns implementation execution and release engineering. Harbor (port 9013) owns business need, priority, and acceptance (source: `docs/interoffice-operations.md`).
- Foundry and Harbor share one engine/runtime with logical office separation (assumption, unconfirmed; source: `docs/foundry-both-offices-plan.md` A1 / Open Decision #3).
- The day-to-day cross-office path is `Ella (Harbor) → Kael (Foundry)` via signed bridge envelopes; strategic/risk/capital/live-trading/credential decisions escalate to owner (source: `docs/interoffice-operations.md`).
- Harbor income options are being framed separately as options-to-validate (trading service revenue, client engagements, productized internal tools) with no numbers committed (source: `docs/harbor-income-discussion-report.md`).

## 3. How tech contributes to revenue (options to validate)

| Option | How Foundry contributes | Revenue link | Validation needed |
|---|---|---|---|
| A. Enable Harbor trading service | Build/operate reliable trading workflows, risk gates, reconciliation, and acceptance-verified releases | Supports Harbor service revenue (indirect) | Confirm Harbor target stream + SLA/risk constraints (owner) |
| B. Client delivery engagements | Deliver scoped software/automation projects using the office pipeline (PO->build->QA->release) | Billable project fees / retainers (direct) | Define offer, pricing model, capacity reserve, legal/commercial owner |
| C. Productized internal tools | Package reusable office components (bridge, QA gates, token-watch, collab channels) as deployable product | License/subscription or setup fees (direct) | Identify buyer, packaging boundary, support cost |
| D. Cost avoidance / margin protection | Reduce token waste, prevent defects, automate ops (token-watch, SOP checks, queue/bridge reliability) | Protects margin (indirect) | Measure baseline vs saved cost; no revenue claim without data |

*All options are hypotheses to validate; no revenue, pricing, or margin numbers are stated as facts.*

## 4. Coordination plan

- **Lead:** Product Owner (Foundry) with Kael for technical feasibility/effort; Ella/Harbor PO for cross-office options.
- **Inputs needed:** owner revenue goal (time horizon, target), risk appetite, which markets/clients are in scope, capacity that may be reserved for revenue work vs internal work.
- **Next steps (1 week):**
  1. Owner picks 1-2 options to explore (decision gate).
  2. PO drafts a one-page offer hypothesis per selected option (customer, problem, delivery shape, cost/risk).
  3. Kael estimates delivery effort and operational constraints; Niva flags quality/security gates.
  4. Report back with go/no-go recommendation and required owner decisions.

## 5. Report-back summary

- **Current status:** Planning only. No income stream selected, no pricing, no revenue committed.
- **Needed from owner (strategic):** (1) choose priority option(s) A-D; (2) confirm whether Foundry is a shared service for Harbor or may take external revenue work (capacity model); (3) set risk/commercial constraints (what Foundry must not do); (4) name target customer/market if option B/C is selected.

## 6. Acceptance criteria

- [ ] Report names concrete revenue-contribution options and labels them as hypotheses.
- [ ] Each option states Foundry's role, revenue link, and validation needed.
- [ ] Coordination lead, inputs, and next steps are named with a 1-week discovery window.
- [ ] Explicit owner decisions are listed; no fabricated numbers presented as facts.
- [ ] Consistent with interoffice boundaries (Harbor business/risk decisions stay with Harbor/owner).

## Assumptions

- A1: Foundry capacity is currently allocated to internal/Harbor support unless owner reserves revenue capacity (see `foundry-both-offices-plan.md` Open Decision #1).
- A2: Any external/client work requires owner approval for scope, commercial terms, and risk.