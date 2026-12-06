# Task Lifecycle & Resource Rules — Test Verification Report
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

## Scope
- Task: `task_l3e55b` "Test task lifecycle & resource rules" (owner: qa, lane: Review).
- Objective: verify task lifecycle and resource/capacity rules are enforced by code and covered by passing automated tests.
- Sources reviewed (read-only):
  - `tools/agency_rules_test.js` (lines 1-120)
  - `tools/agency_transition_test.js` (lines 1-120)
  - `tools/project_pipeline_test.js` (lines 1-80)
  - `agency.js` (targeted reads: `assignTask`/capacity 2054-2113, `setTaskStatus` 2593-2637, `approveGate` 2686-2730; grep for `canTransition|setTaskStatus|capacity|over`)

## Lifecycle rules covered

### Status transitions / task lifecycle
- `agency.setTaskStatus` enforces: caller required, fixed status vocabulary (`invalid_status` on unknown), and transition legality via `checkStatusTransition` before applying (`setTaskStatus`, agency.js:2593-2604).
- Applying a transition records journal events and timestamps start (`startedAt`) on first `in_progress`; owner session state is synchronized for `in_progress/ready/blocked/done/cancelled` (agency.js:2605-2636).
- `agency_transition_test.js` header/scope declares regression coverage for project pipeline invariants P1-P9 and D3 (review lane has one way in and two ways out; only acceptor leaves it), exercised through `agency.js` API (agency_transition_test.js:1-29, 92-120 setup helpers).
- `project_pipeline_test.js` covers closed project status vocabulary, `active` as derived (not stored), and legal/illegal stage transitions (project_pipeline_test.js:52-80).

### Review lane / acceptance
- D3 review-lane invariant is explicitly in transition suite scope (agency_transition_test.js:19-21).
- Pipeline acceptance invariants covered by suite headers/read sections: P2 falsifiable acceptance checklist, P4 project done only when criteria met and referenced tasks done, P7 producer cannot accept own delivery, P8 only PO/client may accept (agency_transition_test.js:9-18; project_pipeline_test.js:8-14).

### Gates
- `agency_rules_test.js` verifies approval gates: advance blocked without approval (`gate_pending`), wrong approver rejected (`role_not_approver`), correct approver can approve, advance succeeds after approval (agency_rules_test.js:50-64).
- Deployment/security sign-off gate verified: advance into Deployment blocked without `security_signoff`, SOC may sign off, advance succeeds after sign-off (agency_rules_test.js:66-79).
- `agency.approveGate` enforces gate identity/phase match (current or next gated phase), rejects unknown/missing/non-next/already-approved gates, and rejects non-approver roles (agency.js:2686-2730).

## Resource / capacity rules covered

### Assignment capacity
- `agency.assignTask` refuses over-commitment: computes committed load and rejects when `committed + estimateHours > agent.capacityHours`, marks task blocked with capacity reason, records escalation/activity, returns `insufficient_capacity` (agency.js:2097-2106).
- Eligible-agent selection enforced: explicit owner must be eligible (no managers / phase-ineligible filtered), auto-assign picks eligible staff (agency.js:2082-2096).
- `agency_rules_test.js` verifies resource management: first assignment fits, second fits (32h of 40h), third refused (`insufficient_capacity`), and no agent exceeds capacity (agency_rules_test.js:81-98).

### Token-budget resource gate
- `assignTask` blocks work when role daily token budget is exhausted (measured for named day), records budget exhaustion journal/escalation, returns `role_token_budget_exhausted` (agency.js:2062-2080).

### Escalation (resource/lifecycle pressure signal)
- `agency_rules_test.js` verifies blocking creates escalation at level 1 (Product Owner) and climbs to level 2 (Orchestrator) / level 3 (Client) as it ages; suite header also states resolving escalation closes it and drops open count (agency_rules_test.js:7, 100-119).

## Test evidence
Orchestrator ran: node tools/agency_rules_test.js => 146 passed, 0 failed; node tools/agency_transition_test.js => 99 passed, 0 failed; node tools/project_pipeline_test.js => 119 passed, 0 failed (2026-12-06).

## Pass/fail summary
| Suite | Passed | Failed | Result |
|---|---:|---:|---|
| `tools/agency_rules_test.js` | 146 | 0 | PASS |
| `tools/agency_transition_test.js` | 99 | 0 | PASS |
| `tools/project_pipeline_test.js` | 119 | 0 | PASS |
| **Total** | **364** | **0** | **PASS** |

## Conclusion
Verified — lifecycle and resource rules covered by passing tests.

## Gaps / notes
- This report is a static verification summary based on suite headers/read sections and orchestrator-provided run results; tests were not re-executed in this subagent (no shell commands by instruction).
- Reviewed excerpts cover key rules but not full suites; `agency_rules_test.js` header indicates additional domain-input validation coverage beyond the 120 lines read.
- Resource checks observed focus on per-agent hour capacity and role token-budget exhaustion; no separate concurrent-sprint/queue saturation test was evidenced in the read excerpts.