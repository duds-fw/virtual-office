# Office Workflow & Requirements Map

## Six project stages (RACI)

Source: `docs/design-project-pipeline.md` §2; `project-pipeline.js` `PROJECT_TRANSITIONS` / `PROJECT_STAGE_ORDER`.

| # | Stage | Accountable (A) | Responsible (R) |
|---|---|---|---|
| 1 | Registration | Owner | Owner (PO consulted, Orchestrator informed) |
| 2 | Triage | Product Owner | Product Owner (Orchestrator, QA consulted) |
| 3 | Planning | Product Owner | Orchestrator (delivery roles consulted) |
| 4 | Delivery | Product Owner | Phase-matched delivery role (QA, NetSec, DevOps/SRE consulted) |
| 5 | Acceptance — verification | Product Owner (accepts) | Quality Assurance (verifies) |
| 5 | Acceptance — ratification | Owner | Product Owner (only if scope/budget/risk changes) |
| 6 | Done | Orchestrator | Orchestrator |
| — | Cross-project timeline | Orchestrator | Orchestrator |

A project is `registered → triaged → planning → delivering → acceptance → done`; `cancelled` is reachable from any live stage; `done` is terminal. Invariants P1–P9 (P2 falsifiable typed binary checklist; P4 project `done` requires every criterion `met` and every `metBy` task `done`; P7 no self-acceptance; P9 Orchestrator owns cross-project sequencing).

## Approval gates

Source: `agency.js` `DEFAULT_GATES` (site gates may override; `GATES`).

- `design_approval` guards **Development**; approvers: `ui_ux_designer`, `product_owner_product_manager`.
- `security_signoff` guards **Deployment**; approvers: `network_and_security`, `security_operations_soc`.

A task advancing to a gated phase is blocked (`gate_pending`) until approved; `done` refused while a phase gate unsigned (F-03). Deployment gate currently closed pending hardening (F-01/F-02/F-03) + re-review.

## Task status lanes

Source: `agency.js` `STATUSES`, `STATUS_TRANSITIONS`, `setTaskStatus` / `advanceTask`.

Lanes: `backlog`, `ready`, `in_progress`, `review`, `blocked`, `done`, `cancelled`. Open (capacity-holding): `ready`, `in_progress`, `review`. Closed: `done`, `cancelled`.

- `in_progress → review`: executor submits.
- `review → done`: acceptor accepts; `review → in_progress`: changes requested.
- Only client/Orchestrator/Product Owner decide work in review (P7/P8).

**Done requires a deliverable** (P3): `deliverable.summary` set; `kind: code` must carry commit SHA in `ref`.

## Version control rule

Standing rule: every code change committed locally before task leaves `in_progress`; a `code` deliverable must carry commit SHA in `deliverable.ref`. Never push, PR, tag, or write remote without owner go-ahead. Never commit `state/` (server-owned).

## Token / budget discipline

- Project budget strict: **80h**; no overrun without owner-raised report item (D7.1).
- Per-role daily paid-token cap: **1,000,000** (`AGENCY_ROLE_TOKEN_BUDGET`); Orchestrator lead uncapped; free-model tokens excluded (D11).
- Do not exceed budget; raise as digest/report item with overrun, reason, options.

Produced for task_b8zgei.