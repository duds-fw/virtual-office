<!-- office:board-history-record -->
# Harbor Income Discussion — Planning Report

**Task:** `task_rihxl4` "Harbor income discussion: coordinate and report back"  
**Phase:** Planning  
**Status:** Planning only (no income committed)  
**Date:** 2026-12-06

## 1. Purpose

Coordinate a Harbor income discussion and report back options and status for an owner decision. This report frames what Harbor could evaluate as income sources, who coordinates the discussion, and what the owner must decide before any commitment.

## 2. Context (from existing docs)

**Harbor (what it is).** Harbor Trading is the stock/trading office (port 9013). Its roster includes Product Owner (Mira), Tech Liaison (Ella), Trading Desk (Tessa), Market Maker (Max), Market Risk & Limits (Asha), Broker-Dealer Compliance (Paula), Settlement & Reconciliation (Finn), and supporting data/infra/security roles (source: `docs/interoffice-operations.md`, Offices / Full roster / Ownership rules). Harbor owns business need, priority, and acceptance; Mira accepts or rejects delivery; Asha owns risk/compliance boundaries; Finn reconciles business/technical deltas (source: `docs/interoffice-operations.md`, Ownership rules).

**Foundry (counterpart).** Foundry is the tech office (port 9012) led for delivery by Kael, with Niva as QA/Security/Release Gate; Foundry owns implementation execution and release engineering (source: `docs/interoffice-operations.md`, Offices / Ownership rules).

**How they interact.** The only day-to-day handoff path is `Ella (Harbor) → Kael (Foundry)` (source: `docs/interoffice-operations.md`, Primary contact bridge). Work crosses offices as signed envelopes over `INTEROFFICE_BRIDGE_SECRET` with statuses `project_proposal` through `accepted/rework_request/rejected`; development decisions are office-to-office unless they affect owner authority, risk, capital, live trading, credentials, or scope/governance (source: `docs/interoffice-operations.md`, Request statuses / Operating rule / Exchange). The bridge runs in both directions and is implemented/verified (M1–M7): Harbor sends proposals/verdicts, Foundry adopts proposals into staffable work and reports `delivery_ready`; handoff states are `requested → proposed → delivered → accepted | rework_requested | rejected` (source: `docs/harbor-stafffoundry-bridge-plan.md` §1, §4, §10; `docs/interoffice-operations.md`, Current state).

**Shared-engine assumption.** Current planning assumes one engine/runtime with two office contexts (Foundry and Harbor) and logical separation by markers/channels, not two deployed engines; this is unconfirmed and requires owner confirmation (source: `docs/foundry-both-offices-plan.md` §2, §3.1, Assumption A1, Open Decision #3). Routing today is partly heuristic (Harbor marker/string match) with a recommendation to make office/channel explicit (source: `docs/foundry-both-offices-plan.md` §2, §4).

## 3. Income Discussion Frame (options to validate — not commitments)

The following are **plausible options to evaluate**, not revenue commitments, forecasts, or approved offers. No amounts, margins, or dates are claimed as facts.

| Option | What to evaluate | Harbor roles to involve (per roster) | Key validation questions |
|---|---|---|---|
| A. Trading service revenue | Revenue from trading-desk / market-making activity using Harbor's trading capabilities. | Mira (owner/priority), Tessa (desk), Max (MM), Quinn/Rhea (quant/market intel), Asha (risk), Paula (compliance), Finn (settlement) | Is trading activity within owner-authorized risk/capital limits? What regulatory/compliance gates apply? What is the measurable success signal? (Source roles: `docs/interoffice-operations.md` roster.) |
| B. Client engagements | Paid delivery/analysis engagements where Harbor provides trading-domain expertise or Foundry provides build capacity to a defined client. | Mira + Ella (intake/handoff), Asha/Paula (boundary), Foundry Kael/Niva for delivery feasibility | Who is the client, what is the offer, and what acceptance criteria define done? Cross-office delivery follows the bridge/acceptance flow. (Source: `docs/interoffice-operations.md`, `docs/harbor-stafffoundry-bridge-plan.md` §4.) |
| C. Productized internal tools | Package a repeatable internal capability (e.g., reporting, workflow, or bridge-enabled service) as a productized offering. | Mira (product), Ella/Kael (cross-office scope), Rhea/Quinn/Dexter (data/analysis), Foundry delivery roles | Is there a concrete buyer/problem? What is the smallest verifiable v1? Any build requires Harbor-owned acceptance criteria before Foundry planning (Source: `docs/harbor-stafffoundry-bridge-plan.md` §6, §9). |

**Assumption (explicit):** Option viability depends on owner authority, risk, capital, credentials, and compliance boundaries; items touching those require owner escalation per operating rule (source: `docs/interoffice-operations.md`, Operating rule).

## 4. Coordination Plan

**Lead:** Mira (Harbor Product Owner) owns business prioritization/acceptance framing. **Coordinator/liaison:** Ella routes cross-office questions to Kael via the established `Ella → Kael` path (source: `docs/interoffice-operations.md`). **Foundry contact:** Kael (delivery feasibility only; no commitment).

**Inputs needed (before option selection):**
- Owner goal: income target type (cashflow, validation, strategic learning) — *owner-provided; not assumed*.
- Constraints: capital/risk limits, compliance boundaries, credentials/access, time/budget cap (owner authority boundary; source: `docs/interoffice-operations.md`, Operating rule).
- Target market/customer: internal only, Harbor-side client, or external client — *owner-provided*.
- Capacity model: shared Foundry service vs. dedicated Harbor capacity (open decision carried from `docs/foundry-both-offices-plan.md` §6 #1).

**Timeline / next steps (1-week discovery, planning only):**
1. **Day 1-2 (Mira/Ella):** Confirm owner goals, constraints, and target market; pick 1-2 options to evaluate (not all three).
2. **Day 3-4 (option owners):** For each selected option, draft a one-page brief: offer, customer, required roles, risks/boundaries, and a falsifiable acceptance checklist for a discovery deliverable.
3. **Day 5 (Mira + Kael if build needed):** Feasibility check; if Foundry work is needed, prepare a Harbor `project_proposal` with typed acceptance criteria (source: `docs/harbor-stafffoundry-bridge-plan.md` §6/#9).
4. **Day 5 (owner decision gate):** Report back with evaluated options, risks, and a go/no-go/park decision request.

## 5. Report-Back Summary

**Current status:** Planning only. No income stream selected, no revenue committed, no trading/capital authority granted, no external offer made.

**What is needed from owner (explicit decisions):**
1. Pick the target income stream to evaluate first (A, B, C, or "park").
2. Confirm risk/capital/compliance constraints and any authority boundaries (including whether live trading/credentials are in scope — default: out of scope unless owner authorizes).
3. Confirm target market/customer and service model (shared vs. dedicated capacity).
4. Approve the 1-week discovery window and name the owner decision gate reviewer (owner/PO).

## 6. Acceptance Criteria (testable)

- [ ] Report names the three income options (A-C) and labels each as "option to validate, not commitment."
- [ ] Report names coordination owners: Mira (lead), Ella (liaison), Kael (Foundry feasibility contact).
- [ ] Report includes next steps with a 1-week discovery timeline and an owner decision gate.
- [ ] Report lists explicit owner decisions required (income stream, risk/timeline/authority constraints, target market, capacity model).
- [ ] Report states current status as planning only with no income committed.
- [ ] Report contains no fabricated numbers presented as facts (no revenue, margin, or date claims beyond the proposed 1-week planning window).
- [ ] Context claims cite source docs (`interoffice-operations.md`, `harbor-stafffoundry-bridge-plan.md`, `foundry-both-offices-plan.md`).