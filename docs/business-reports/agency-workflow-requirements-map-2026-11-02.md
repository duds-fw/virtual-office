# Agency Workflow & Requirements Map — 2026-11-02

## 1. End-to-end pipeline and RACI

Source: `/home/stocks/virtual-office/project-pipeline.js` (`PROJECT_TRANSITIONS`, `PROJECT_STAGE_ORDER`), `/home/stocks/virtual-office/AGENTS.md` §Project pipeline, `/home/stocks/virtual-office/docs/design-project-pipeline.md`.

Six stages, one accountable (A) owner each:

| # | Stage | Accountable (A) | Responsible (R) |
|---|---|---|---|
| 1 | Registration | Owner | Owner (PO consulted, Orchestrator informed) |
| 2 | Triage | Product Owner | PO (Orchestrator, QA consulted) |
| 3 | Planning | Product Owner | Orchestrator (delivery roles consulted) |
| 4 | Delivery | Product Owner | Phase-matched delivery role (QA, NetSec, DevOps/SRE consulted) |
| 5 | Acceptance — verify | Product Owner (accepts) | QA (verifies) |
| 5 | Acceptance — ratify | Owner | PO (only if scope/budget/risk changes) |
| 6 | Done | Orchestrator | Orchestrator |
| — | Cross-project timeline | Orchestrator | Orchestrator |

Statuses stored: `registered, triaged, planning, delivering, acceptance, done, cancelled`; `active` is a derived alias for `planning`/`delivering`, never stored. `cancelled` reachable from any live stage; `done` terminal. Registration needs no standing project; P1 forbids an active sprint in `registered`/`triaged`; P2 forbids leaving `triaged` without a non-empty falsifiable acceptance checklist; P4 forbids `done` unless every criterion is `met` and every `metBy` task is `done` and owned by the same project; P7 forbids self-acceptance; P8 restricts acceptance to Product Owner or client; P9 puts cross-project sequencing with the Orchestrator.

## 2. Task lifecycle and status lanes

Source: `/home/stocks/virtual-office/agency.js` (lines ~406–450, 1099–1358, 1456–1567, 1990–2173).

Task statuses: `backlog, ready, in_progress, review, blocked, done, cancelled`. Open (capacity-holding): `ready, in_progress, review`; closed: `done, cancelled`. Transitions (`STATUS_TRANSITIONS`): `in_progress → review` (executor submits); `review → done` (acceptor accepts); `review → in_progress` (changes requested); review has no other exit. Only client/Orchestrator/Product Owner decide work in review (P7/P8); executor cannot accept own work.

Validation rules: phase must be one of `PHASES` (default `Planning`); role must exist on `ROSTER` and be eligible for that phase; estimate 0.25–200 hours; sprint must belong to the same project (P5). A task advances phases through `advanceTask`; a phase gate (`design_approval` for Development, `security_signoff` for Deployment) must be `approved` or the task blocks with `gate_pending`. `done` requires `deliverable.summary` (P3); a `kind: code` deliverable requires commit SHA in `ref` (standards rule). `acceptanceStatus` lanes: `pending` (submitted to review), `accepted`, `changes_requested` (resets criterion verdicts and returns project to planning). Criterion verdicts freeze after project `done` (`criterion_frozen`). `updateTask` PATCH obeys the same transition table (D3); mismatched project/sprint ids are refused (`project_mismatch`, `sprint_project_mismatch`).

## 3. Artifact location, structure and acceptance rules

Artifacts live under `/home/stocks/virtual-office/docs/` (deliverables under `/docs/business-reports/`, paths recorded relative to office root); state under `/home/stocks/virtual-office/state/` (server-owned, never committed). Project-level delivery: `delivery: { summary, items[{ ref, summary, taskId }] }`; task-level `deliverable: { kind, summary, ref, url, at }`. Acceptance criterion: `{ id, text, met, metBy[], evidence, verifiedAt, verifiedBy }` — `met` created false, verified by QA with evidence (non-blank, ≤ 2000 chars); `metBy` must be the project's own tasks.

P1–P9 (summary): P1 no active sprint in registered/triaged; P2 exit triage requires non-empty falsifiable typed binary checklist; P3 `done` task requires `deliverable.summary`; P4 `done` project requires all criteria met with `metBy` task and each task `done` and same-project; P5 task projectId matches sprint projectId; P6 metrics scoped by projectId (optional); P7 acceptor differs from evidence producers; P8 only Product Owner or client accepts; P9 Orchestrator sequences contender work (no overtaking). Error codes: `project_not_registered`, `no_acceptance_criteria`, `criterion_not_falsifiable`, `missing_deliverable`, `illegal_project_transition`, `acceptance_not_met`, `criterion_unverified`, `self_acceptance`, `acceptor_not_authorised`, `criterion_frozen` (plus task-side `missing_deliverable_ref`). Migration at load: legacy `active → delivering`, unknown → `registered`, default fields; legacy done tasks receive `kind: record` deliverable with `migrated: true`. Archive: closed sprint closure preserves records; cancelled projects retain records; no deletion.

## 4. Standards and maintenance per role

- Token budget: per-role daily paid-token cap 1,000,000 (`AGENCY_ROLE_TOKEN_BUDGET`, tunable at runtime); Orchestrator lead uncapped; free-model tokens excluded (D11). Role Token budget exhaustion blocks assignment (`role_token_budget_exhausted`) and escalates.
- Capacity: sprint capacity per role (capacityHours, per two-week sprint); assignment blocked when free hours insufficient; `dispatchBacklog` staffs oldest-first.
- Approval gates: `design_approval` (Development) and `security_signoff` (Deployment) staffed only by roster members, validated at load.
- Version control: every code change committed locally before a task leaves `in_progress`; a `code` deliverable must carry commit SHA in `deliverable.ref`; never push/PR/tag/remote without owner go-ahead; never commit `state/` (server-owned; `state/client.json` holds Telegram bot token, gitignored).
- Escalation path: agent → Product Owner → Orchestrator → client; blocked tasks record escalations.
- Browser verification required for client-visible changes (playwright MCP).
- Decision policy: strategic matters (scope, budget, risk) go to owner; execution matters stay inside office.

## 5. Proposed API/storage/performance checks and security gates

API (read source in `/home/stocks/virtual-office/server.js`): `GET /api/agency/state`, `/workload`, `/metrics`, `/savings`, `/lessons`, `/models`, `/health`; `POST /api/agency/task/:id/status`, `POST /api/agency/task/:id` (PATCH/DELETE), `POST /api/client/decision`, `POST /api/client/notify` (≤4000 chars). Status writes must be the single path through `setTaskStatus`/`updateTask` (D3). Storage: server-owned in-memory state persisted to disk; never edit JSON while running; writes atomic with state held in memory. Required checks: P-invariant gates on every transition; deliverable ref validation at both advance and PATCH paths (defense in depth, lines ~1304–1326 and ~2082–2117); criteria freeze after `done`; cross-project isolation (tasks filtered by projectId); no active sprint creation before triaged (P1). Performance: workload panel capacity math per role; standup computation; activity slice 50 entries; ensure verifyCriterion task filter owns tasks (avoids cross-project evidence). Security gates: approval-gate approvers staffed at load; role-based scope table (server.js S2 trust boundary); credential file `state/credentials.json` mode 0600; owner bot token gitignored; never route minimax-coding-plan through caveman proxy; browser/API verification for UI changes.

## 6. Recommendation priorities (next implementation step)

1. Wire project-level `transitionProject` + `setAcceptanceCriteria` endpoints (already functions) to REST routes with full invariant coverage; verify via `tools/project_pipeline_test.js`.
2. Enforce task-side deliverable ref validation on both PATCH and `advanceTask` paths (implemented; add regression for `missing_deliverable_ref`).
3. Ship QA verification pass route (`verifyCriterion`) with evidence bounds and frozen-verdict handling; add self-acceptance refusal tests (P7/P8).
4. Add cross-project isolation tests for criteria `metBy` and metrics filter (P5/P6).
5. Re-open/re-review deployment gate hardening (F-01/F-02/F-03) and `security_signoff` recoverability check before any code deliverable closes.
6. Record completed tasks commit SHA in deliverable refs and run conventional-commit audit on `git status`.

Acceptance check: document 800–1200 words, facts only, no code; every invariant P1–P9 represented; status lane P3 ref rule included.
