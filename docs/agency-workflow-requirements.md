# Agency Workflow & Requirements Map

Source of truth: `docs/design-project-pipeline.md` §2–4 and `project-pipeline.js`.
Stage machine lives in `project-pipeline.js`; state in `agency.js`.

## Pipeline (six stages)

| # | Stage | Entry condition | Exit condition | Owner (A) |
|---|---|---|---|---|
| 1 | Registration | An ask exists | Project created with goal + acceptance bar | Owner |
| 2 | Triage | Project registered | Scoped: budget, deadline, acceptance checklist | Product Owner |
| 3 | Planning | Triaged | Sprints opened, tasks with estimates + owners | Product Owner (PO + Orchestrator do the work) |
| 4 | Delivery | Planned | All sprint work done; checklist evidenced | Product Owner (delivery roles do the work) |
| 5 | Acceptance | Delivered | PO accepts or requests changes | Product Owner (QA verifies) |
| 6 | Done | Accepted | Project closed; lessons recorded | Orchestrator |

Statuses: `registered → triaged → planning → delivering → acceptance → done`,
with `cancelled` reachable from any live stage; `done`/`cancelled` terminal.
`active` is a derived alias for `planning`/`delivering`, never stored.

## RACI summary

| Stage | R | A | C | I |
|---|---|---|---|---|
| Registration | Owner | Owner | PO | Orchestrator |
| Triage | Product Owner | Product Owner | Orchestrator, QA | Owner |
| Planning | Orchestrator | Product Owner | Delivery roles | Owner |
| Delivery | Phase-matched delivery role | Product Owner | QA, NetSec, DevOps/SRE | Orchestrator |
| Acceptance (verify) | Quality Assurance | Product Owner | NetSec, DevOps/SRE | Orchestrator, Owner |
| Acceptance (ratify) | Product Owner | Owner | — | Orchestrator |
| Done | Orchestrator | Orchestrator | Product Owner | Owner |
| Cross-project timeline | Orchestrator | Orchestrator | Product Owners | Owner |

## Gates per stage

Task phases (within Delivery): `Planning → Analysis → Design → Development → Review → Deployment → Operations`.
Approval gates block phase entry:
- `design_approval` (entering Development) — approvers: UI/UX Designer, Product Owner.
- `security_signoff` (entering Deployment) — approvers: Network & Security, Security Ops (SOC).

Project-stage gates: `registered→triaged` (PO), `triaged→planning` (PO + valid checklist, P2),
`planning→delivering` (PO, no active sprint before planning, P1), `delivering→acceptance` (acceptor authorised, P7/P8),
`acceptance→done` (all criteria met, P4; acceptor authorised, P7/P8), `acceptance→planning` (request changes, PO/client).

Escalation path for blocked work: Product Owner (1) → Orchestrator (2) → Client (3).

## Acceptance is two acts

1. Verification (QA): marks each criterion `met`/`unmet` against evidence.
2. Decision (Product Owner): accepts or requests changes.
Owner ratifies only when scope, budget, or risk changed. The office never accepts
its own work (P7): delivery role and accepting role are always different.

## Invariants (P1–P9)

- **P1** — A project in `registered`/`triaged` has no active sprint. Enforced in
  `createSprint` and the transition guard.
- **P1b** — A sprint never outlives its project; reaching `done`/`cancelled`
  closes its active sprint in the same transition.
- **P2** — A project leaves `triaged` only if `acceptanceCriteria.length > 0` and
  every criterion is a single falsifiable claim (typed checklist; `met`/`metBy[]`).
- **P3** — A task reaches `done` only if `deliverable.summary` is set.
- **P4** — A project reaches `done` only if every criterion is `met === true`,
  has ≥1 `metBy` task, and every referenced task is `done`.
- **P5** — Every task's `projectId` matches its sprint's `projectId`.
- **P6** — `metrics()` is project-scoped (optional `projectId`, defaults to active project).
- **P7** — The role that performed a delivery may not accept that delivery;
  accepting role must differ from every role that produced a `metBy` task.
- **P8** — Only `product_owner_product_manager` or `client` may accept a project.
- **P9** — The Orchestrator owns the cross-project delivery timeline; projects
  contend for shared role capacity and may not be advanced out of order unless
  the Orchestrator has sequenced them explicitly.

## Deliverable shape

Task (on `→ done`): `{ summary (required), kind: code|doc|decision|config|analysis, ref?, evidence? }`.
Project (on entering acceptance): `acceptanceCriteria[]` (typed checklist) and
`delivery: { summary, items: [{ ref, summary, taskId }] }`.

## Key error codes

`project_not_registered`, `no_acceptance_criteria`, `criterion_not_falsifiable`,
`missing_deliverable`, `illegal_project_transition`, `acceptance_not_met`,
`criterion_unverified`, `self_acceptance`, `acceptor_not_authorised`,
`unknown_sprint`, `sprint_not_active`, `sprint_project_mismatch`.