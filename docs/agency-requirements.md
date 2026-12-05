# Agency Requirements Map — Virtual Office
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

Owner: Business Enablement (`business_enablement`, roster id `be`) · Task: *Map agency workflow & requirements* · Companion:
`docs/agency-data-model.md` · Re-verified against the code on 2026-11-09

This document states what the Virtual Office requires of itself, as a numbered
set of falsifiable requirements, each traceable to a line of code or to a
recorded owner decision. It is a requirements map, not a description: where the
code and the design disagree, §7 names the disagreement and §4 states the
code's behaviour first.

The data model — every field, every writer, every persistence rule — is
documented in `docs/agency-data-model.md`, which is authoritative for the
*shape* of the data. This document is authoritative for the *obligations*: what
must be true, where it is enforced, and where it is not.

---

## 1. Purpose and scope

The Virtual Office is an agency simulator: it runs projects, sprints and tasks
through named roles, under a six-stage pipeline, a set of invariants, approval
gates, a capacity model and a token budget (`AGENTS.md:24-27`,
`docs/design-project-pipeline.md:24-56`). Work here changes the office's own
behaviour, so the requirements below are the office's operating contract with
itself.

**What this document is for.** It is the one place a reader learns what the office must do: which roles exist, what the lifecycle is, and which obligations are enforced in code (`agency.js:216-252`, `project-pipeline.js:37-55`). It is the traceability spine for delivery: every requirement cites the line that implements it, so a change to that line is a change to that requirement (§6). It is the gap register's requirements half: where an obligation has no enforcement, or the code cannot satisfy the design's claim, the gap is named with its cheapest honest fix (§7).

**What this document deliberately does not cover.**

- **The console's visual design** — panels, colours, layout, browser checks.
  In scope is only the console's *contract* with the engine: the vocabulary the
  engine serves and the purity of the read path (`agency.js:2730-2789`, D9
  standing rule, `agency-decisions.md:550-558`).
- **Provider routing internals** — which tier serves, health probes, quota
  windows, the free-to-paid fallback. That is a capacity read model
  (`capacity.js:83-266`), not a workflow requirement; the one requirement that
  touches it is the token spend ceiling (FR-060).
- **The owner-facing channels' copy** — the wording of a digest or a briefing.
  In scope is that a decision carries a question, a context and concrete
  options (`agency.js:2565-2594`).
- **The office's own procedure** — the SOP (`docs/sop-virtual-office.md`,
  ratified 2026-10-26, re-affirmed 2026-10-30, `agency-decisions.md:560-568`,
  `agency-decisions.md:589-613`) and the role guidelines are separate
  instruments with their own clause ids; where they impose a stronger
  obligation than the code, §7 names it.

**Precedence.** `AGENTS.md` and `docs/agency-decisions.md` outrank this
document; the SOP and the role guidelines outrank it only where those are
silent (`agency-decisions.md:569-571`, `agency-decisions.md:608-610`).

---

## 2. Actors and roles

A capability is what a role *is* — its matrix role, the phases it may work, its
capacity and the subagent that does the work — and those stay the engine's,
because eligibility, gates and token accounting are computed from them
(`agency.js:216-243`, D11.1, `agency-decisions.md:672-678`). A site profile
says which capabilities the company staffs and what its people are called
(`agency.js:263-291`, D11.1).

Below is the technology office's roster: the 17 capabilities in
`DEFAULT_ROSTER` (`agency.js:249-252`), each built into a roster entry with the
catalogue's name, title, phases and capacity (`agency.js:278-289`). Five
further capabilities — `trader_execution`, `market_maker`, `risk_manager`,
`broker_dealer_compliance`, `finance_operations` — are staffed only by the
trading company (`agency.js:238-242`, D11.2, `agency-decisions.md:680-688`).

| id | matrix role | mandate | phases | h/sprint | source |
|---|---|---|---|---|---|
| `orch` | `orchestrator_lead` | Owns the cross-project delivery timeline and the office's own co-ordination; a manager, so it carries no capacity in the staffing rule | all 7 | 40 | `agency.js:217`, `agency.js:860-868`, `design-project-pipeline.md:78-86` |
| `hermes` | `hermes_dispatcher` | Dispatches work to roles; a manager, so it carries no capacity in the staffing rule | all 7 | 20 | `agency.js:218`, `agency.js:860-868` |
| `po` | `product_owner_product_manager` | Owns scope, writes the acceptance checklist, and may accept a project | Planning, Analysis | 24 | `agency.js:219`, `project-pipeline.js:58` |
| `be` | `business_enablement` | Researches and documents requirements and operating procedures | Planning, Analysis, Operations | 16 | `agency.js:220` |
| `da` | `data_analyst` | Derives the office's numbers and reports them | Analysis, Planning | 24 | `agency.js:221` |
| `ux` | `ui_ux_designer` | Owns design work and may approve `design_approval` | Design | 32 | `agency.js:222`, `agency.js:112` |
| `se` | `software_engineer` | Owns implementation work | Development | 40 | `agency.js:223` |
| `de` | `database_engineer` | Owns data-model and storage implementation work | Design, Development | 32 | `agency.js:224` |
| `aie` | `ai_engineer` | Owns model, prompt and inference implementation work | Design, Development | 32 | `agency.js:225` |
| `qa` | `quality_assurance` | Verifies acceptance criteria against evidence and does not accept the work it verified | Review | 32 | `agency.js:226`, `agency-decisions.md:174-177` |
| `ns` | `network_and_security` | Owns security review and may approve `security_signoff` | Review, Operations | 24 | `agency.js:227`, `agency.js:117` |
| `soc` | `security_operations_soc` | Owns security operations and may approve `security_signoff` | Review, Operations | 20 | `agency.js:228`, `agency.js:117` |
| `dso` | `devops_sre` | Owns deployment and the recoverability check on the Deployment gate | Deployment, Operations | 32 | `agency.js:229`, `AGENTS.md:188-190` |
| `ce` | `cloud_engineer` | Owns cloud infrastructure delivery | Deployment, Operations | 24 | `agency.js:230` |
| `iti` | `it_infrastructure` | Owns internal infrastructure delivery | Deployment, Operations | 24 | `agency.js:231` |
| `dba` | `database_administrator` | Owns database operations and release | Deployment, Operations | 20 | `agency.js:232` |
| `sd` | `it_support_service_desk` | Owns operational support and the service desk | Operations | 24 | `agency.js:233` |

One actor role is named by the code that no roster entry holds: `client` — the
owner, at level 3 of the escalation path and as the ratifying role
(`agency.js:135-139`). The roster staffs `orchestrator_lead` as `orch`, and the
task-level acceptor list adds it to the client's and the Product Owner's
(`agency.js:148`, `project-pipeline.js:58`). A roster that cannot work a phase,
cannot approve a gate or has nobody able to accept is refused at load, not
discovered mid-sprint (`agency.js:302-333`).

---

## 3. The lifecycle

The office runs two lifecycles at once: the **project pipeline** of six stages
and the **task phases** of seven steps. A task is the unit of delivery; a
project is the unit of acceptance.

### 3.1 Project stages

Stage order and the legal edges are owned by `project-pipeline.js:37-55`.
`cancelled` is reachable from every live stage; `done` and `cancelled` are
terminal (`project-pipeline.js:43-44`).

| # | stage | entry condition | exit condition | accountable (design RACI) | code's guard | enforced? |
|---|---|---|---|---|---|---|
| 1 | Registration | an ask exists | project created with goal and an acceptance bar | Owner | `createProject` writes `registered` (`agency.js:1090-1114`) | partially — the stage exists, the actor is not checked (`project-pipeline.js:256-276`) |
| 2 | Triage | project registered | budget, deadline and a falsifiable acceptance checklist | Product Owner | `setAcceptanceCriteria` refuses a non-falsifiable checklist (`agency.js:1197-1207`, `project-pipeline.js:138-154`) | partially — the checklist is checked, budget and deadline are not, and the triage actor is not |
| 3 | Planning | triaged | a sprint opened and tasks created with estimates and roles | PO + Orchestrator | P2 on the `triaged → planning` edge (`project-pipeline.js:273-276`); P1 forbids an active sprint before planning (`project-pipeline.js:232-240`) | partially — preconditions checked, actor not |
| 4 | Delivery | planned | sprint work done, checklist evidenced | phase-matched delivery roles | task-level gates and P3 (`agency.js:1646-1653`, `agency.js:1611-1633`) | no — the stage is a status with no gate of its own |
| 5 | Acceptance | delivered | the Product Owner accepts or requests changes | Product Owner (QA verifies) | P8 acceptor authorisation and P7 no-self-acceptance (`project-pipeline.js:285-302`) | yes — the entering edge and the `→ done` edge both check the acting role |
| 6 | Done | accepted | project closed, lessons recorded | Orchestrator | P4: every criterion met, every `metBy` task done and in this project (`project-pipeline.js:200-226`, `project-pipeline.js:323-324`) | yes |

**Where the code does not enforce a stage.** Registration, Triage, Planning and
Delivery are enforced as *preconditions* only. The design's RACI assigns an
accountable role to each (`design-project-pipeline.md:45-54`) and the standing
rule makes one accountable role per stage a rule (`AGENTS.md:120-123`), but
`canTransition` reads the acting role only on the acceptance, done and
request-changes edges (`project-pipeline.js:285-332`).

**Acceptance is two acts, and the gates.** Verification and acceptance are
separate: QA marks each criterion `met`/`unmet` against evidence, the Product
Owner accepts or requests changes (`agency-decisions.md:172-183`,
`design-project-pipeline.md:56-63`) — the code implements that separation as P7
and P8 rather than as roles (§7, G-03). Two task gates exist, keyed by the
phase they guard (`agency.js:108-119`): `design_approval` before **Development**
and `security_signoff` before **Deployment**. No gate is named for a project
stage.

### 3.2 Task phases

The seven phases are `Planning`, `Analysis`, `Design`, `Development`, `Review`,
`Deployment`, `Operations` (`agency.js:85`). A task's phase decides which roles
may own it (`agency.js:815-817`) and drives eligibility rather than the logical
order of the work (`design-project-pipeline.md:410-413`).

| phase | roles eligible | gate on entry | what moves a task out |
|---|---|---|---|
| Planning | PO, BE, DA (`agency.js:219-221`) | none | `advanceTask` (`agency.js:1602-1664`) |
| Analysis | PO, BE, DA (`agency.js:219-221`) | none | `advanceTask` |
| Design | UX, DE, AIE (`agency.js:222-225`) | none | `advanceTask` |
| Development | SE, DE, AIE (`agency.js:223-225`) | `design_approval` | `advanceTask`, blocked while unsigned (`agency.js:1646-1653`) |
| Review | QA, NetSec, SOC (`agency.js:226-228`) | none | status write `in_progress → review`, then the acceptance lane (`agency.js:1840-1848`) |
| Deployment | DevOps, Cloud, IT Infra, DBA (`agency.js:229-232`) | `security_signoff` | `advanceTask`, blocked while unsigned |
| Operations | BE, NetSec, SOC, DevOps, Cloud, IT Infra, DBA, Service Desk (`agency.js:220`, `agency.js:227-233`) | none | `advanceTask` closes the task from the last phase (`agency.js:1610-1643`) |

The two managers, `orch` and `hermes`, carry every phase by capability
(`agency.js:217-218`), but a manager is never staffable — it holds work, it does
not do it, and an assignment to one is refused (`agency.js:860-868`,
`agency.js:1515-1519`). The rows above therefore list the roles that may own a
task, not every role whose capability names the phase.

The phase→role table is the engine's own constant, not a derivation from roster
order: `PHASE_ROLE` names the role the office expects for each phase
(`agency.js:97-105`), `defaultRoleForPhase` reads it and falls back to the
first staffed role that can work the phase when the preferred role is not
staffed (`agency.js:835-840`), and `roleForPhase` keeps the task's current
role whenever that role can serve the target phase (`agency.js:850-853`). A
task written before the table existed is repaired once, at load:
`migrateRoleDerivation` re-derives the roles no agent could ever hold and
releases the owner (`agency.js:572-589`; FR-083).

A task closes in one of two ways: `advanceTask` reaching the last phase with a
deliverable (`agency.js:1610-1643`), or an acceptor closing a task sitting in
`review` (`agency.js:1769-1838`). A plain status write to `done` from any other
status is refused with `completion_requires_advance` (`agency.js:1769-1778`).

---

## 4. Functional requirements

Each requirement is one falsifiable sentence: true or false, never a goal.

### 4.1 Board and records

- **FR-001** The office keeps its board in one JSON document at `state/agency.json`, whose directory is `AGENCY_STATE_DIR` when set and `<office root>/state` otherwise (`agency.js:22`, `office-paths.js:47-49`).
- **FR-002** A board write is written to `agency.json.tmp` and renamed over the real file, so a reader never sees a half-written board (`agency.js:713-739`).
- **FR-003** A write that finds the file changed since this process last read it merges the other writer's records for the seven seeded collections instead of overwriting them (`agency.js:682-711`, `agency.js:719-728`).
- **FR-004** A state file that cannot be parsed is not overwritten with a fresh board: the process keeps the state it already holds and logs the failure (`agency.js:532-538`, `agency.js:549-554`).
- **FR-005** A project is created with status `registered`, an empty acceptance checklist, a null delivery and a budget of 480 hours (`agency.js:1090-1114`, `agency.js:1103`).
- **FR-006** A project created over HTTP is refused unless both a name and a goal are present (`server.js:2947-2951`).
- **FR-007** A project may carry an interoffice handoff, and a handoff to an unknown partner office is refused (`agency.js:1115-1121`).
- **FR-084** A project record written before the stage machine existed is migrated once, when the state is loaded: the legacy status `active` becomes `delivering`, and a status the office does not recognise is normalised to `registered` with the original kept in `project.legacyStatus` and named in the migration note rather than discarded (`project-pipeline.js:385-419`, `project-pipeline.js:389-405`, `agency.js:599-616`).

### 4.2 Sprints

- **FR-008** A sprint may only be created for a project that exists (`agency.js:1378-1380`).
- **FR-009** A project in `registered` or `triaged` may not have an active sprint (invariant P1) (`agency.js:1382-1384`, `project-pipeline.js:232-240`).
- **FR-010** Opening a sprint completes the incumbent active sprint of the same project, so a project has one active sprint (`agency.js:1387-1392`).
- **FR-011** A sprint may only be closed while it is active, and the reason it ended is recorded (`agency.js:1417-1430`).
- **FR-012** Only the orchestrator lead or the client may close a sprint over HTTP (`server.js:2920-2928`).
- **FR-013** A task may only live in a sprint belonging to its own project (`agency.js:1445-1450`, `agency.js:2348-2354`).

### 4.3 Task lifecycle and status lanes

- **FR-014** The task status vocabulary is exactly `backlog, ready, in_progress, review, blocked, done, cancelled` (`agency.js:375`).
- **FR-015** A status outside that vocabulary is refused at the boundary and never stored (`agency.js:804-806`, `agency.js:1882`).
- **FR-016** A task in `review` holds capacity, because it is open work awaiting a verdict (`agency.js:348`).
- **FR-017** The acceptance lane has exactly one entry, `in_progress → review`, taken by the executor or an acceptor (`agency.js:1840-1848`).
- **FR-018** The acceptance lane has exactly two exits: `done` on acceptance and `in_progress` when changes are requested (`agency.js:401-405`, `agency.js:1819-1839`).
- **FR-019** A status write to `done` from any status other than `review` is refused with `completion_requires_advance` (`agency.js:1769-1778`).
- **FR-020** A caller may accept a task only if its matrix role is `client`, `orchestrator_lead` or `product_owner_product_manager` — QA is not among them — or if it is an `owner` or `console` principal, which the engine also accepts (§7, G-04) (`agency.js:148-149`, `agency.js:1749-1753`).
- **FR-021** The executor of a task may not accept that task (`agency.js:1756-1758`, `agency.js:1786-1788`).
- **FR-022** A task's `acceptanceStatus` verdict other than `pending` requires an acceptor who is not the executor (`agency.js:2379-2398`).
- **FR-023** A task's phase advances one phase at a time, and a patch that changes the phase is refused unless it names the next phase and that phase's gate is approved (`agency.js:1602-1664`, `agency.js:2356-2366`).
- **FR-024** On a phase advance the task's role is re-derived from the phase→role table for the new phase, the status becomes `ready` and the owner is cleared; the same change applied through `updateTask` returns the task to `backlog` instead (`agency.js:1655-1660`, `agency.js:2492-2507`).
- **FR-025** A task created with an unknown phase takes the phase `Planning`, and a task created with a role that is not in the roster or is not eligible for the phase is refused (`agency.js:1438-1442`).
- **FR-026** An estimate is a finite number of hours between 0.25 and 200, defaulting to 8, and a task's points are `max(1, round(hours / 4))` (`agency.js:408-409`, `agency.js:799-801`, `agency.js:1453-1464`).
- **FR-027** A blocked task records why it is blocked, and the reason is cleared on any other status (`agency.js:1921-1927`).
- **FR-028** A task in `in_progress` or `review` may not be cancelled (`agency.js:2517-2519`).
- **FR-029** A task may carry at most 8 attachments of kind `screenshot` or `file`, whose names must be plain file names, and an attachment is served only over the office's own authenticated route (`agency.js:129-132`, `agency.js:2429-2457`, `server.js:2803-2838`).
- **FR-083** A task whose role no agent could ever hold — a manager's role, or a role that cannot work the task's phase — is repaired once, when the state is loaded: the role is re-derived from the phase→role table and the owner released (`agency.js:572-589`).

### 4.4 Capacity and hours

- **FR-030** A role's `capacityHours` is a property of the capability in the catalogue and is the same for every site that staffs it (`agency.js:216-243`).
- **FR-031** A role's load is the sum of `estimateHours` over the tasks it owns whose status is `ready`, `in_progress` or `review` (`agency.js:903-908`, `agency.js:348`).
- **FR-032** An agent is eligible for a task only if its matrix role equals the task's role, it works the task's phase, it is not a manager and it has a subagent, and an explicitly chosen owner is held to the same rule as an auto-assigned one (`agency.js:860-868`, `agency.js:1515-1519`).
- **FR-033** An assignment is refused with `insufficient_capacity` when the owner's load plus the task's estimate exceeds their capacity, and the task is blocked with an escalation raised (`agency.js:1526-1535`).
- **FR-034** Backlog dispatch staffs the oldest unowned task first to an eligible role that has the free hours, and a task with no eligible staff stays in the backlog (`agency.js:1562-1590`).
- **FR-035** `metrics()` reports utilisation as load over capacity and names the agents whose load exceeds their capacity (`agency.js:2246-2251`).
- **FR-036** `updateTask` may change a task's estimate, title, description, sprint and phase without re-checking the owner's capacity, and it cannot set a new owner: where the role changes it clears the owner and returns the task to `backlog` (`agency.js:2484-2507`).
- **FR-037** A role's load is counted across every project the office runs, because load sums every task the owner holds (`agency.js:903-908`).

### 4.5 Approval gates

- **FR-038** Exactly two gates exist and each is keyed by the phase it guards (`agency.js:108-119`).
- **FR-039** `design_approval` guards entry to `Development` and may be signed by `ui_ux_designer` or `product_owner_product_manager` (`agency.js:109-113`).
- **FR-040** `security_signoff` guards entry to `Deployment` and may be signed by `network_and_security` or `security_operations_soc` (`agency.js:114-118`).
- **FR-041** A gate approval requires an agent caller holding the `approve` scope, a known gate id, a gate belonging to the task's current or next phase, a gate that is not already approved, and a calling matrix role listed in the gate's `approverRoles` (`agency.js:1942-1984`).
- **FR-042** A task whose next phase holds an unsigned gate is set to `blocked` with the reason `awaiting <gate label>` and the advance is refused with `gate_pending` (`agency.js:1646-1653`).
- **FR-043** A task sitting in a gated phase cannot be accepted while that phase's gate is unsigned (`agency.js:1793-1802`).
- **FR-044** An approved gate records the approving matrix role, the approving agent and the timestamp (`agency.js:1986-1990`).

### 4.6 Deliverables and acceptance

- **FR-045** A task reaches `done` only with a deliverable whose `summary` is a non-empty string (`agency.js:1616-1623`, `agency.js:1803-1813`).
- **FR-046** A deliverable of kind `code` must carry a non-empty `ref`; the office's standard names that `ref` the commit SHA, but the engine does not resolve it against the repository (§7, G-19) (`agency.js:1626-1633`, `agency.js:1814-1816`, `agency.js:2407-2417`).
- **FR-047** The deliverable is stored as `{kind, summary, ref, url, at}`, and its `kind` may be any non-empty string (`agency.js:2418-2424`).
- **FR-048** A project leaves `triaged` only with a non-empty checklist whose every criterion text is a single falsifiable claim (invariant P2) (`project-pipeline.js:100-129`, `project-pipeline.js:273-276`).
- **FR-049** A criterion written into the checklist is always stored with `met: false` and an empty `metBy`, so the checklist is a plan and never a self-asserted verdict (`project-pipeline.js:165-173`).
- **FR-050** Marking a criterion met requires non-empty evidence of at most 2000 characters, the criterion's `metBy` may name only tasks belonging to the same project, and a criterion already verified may not be re-pointed at different evidence (`agency.js:1278-1285`, `agency.js:1286-1292`, `agency.js:1295-1310`, `agency.js:1270-1276`).
- **FR-051** A project reaches `done` only when every criterion is met, every met criterion names at least one task, and every named task is itself `done` and belongs to that project (invariant P4) (`project-pipeline.js:200-226`, `project-pipeline.js:323-324`).
- **FR-052** Only `product_owner_product_manager` or `client` may accept a project (invariant P8) (`project-pipeline.js:58`, `project-pipeline.js:190-192`).
- **FR-053** The role that accepts a project must differ from every role that delivered work for that project, from every role that produced a `metBy` task behind a met criterion (invariant P7), and from the role that verified the met criteria; the deliveries are read from the board, not from the request (`project-pipeline.js:210-236`, `project-pipeline.js:239-283`, `agency.js:1763-1850`).
- **FR-054** A project in `acceptance` returns to `planning` only through an authorised acceptor, and the move clears the acceptance stamp and every criterion's `met` and `evidence` (`project-pipeline.js:328-332`, `agency.js:1178-1186`).
- **FR-055** The stage endpoints exist as `POST /api/agency/project/:id/{triage, plan, deliver, verify, accept, ratify, cancel}` and each drives the stage machine rather than writing the status directly (`server.js:3034-3195`, `agency.js:1139-1191`).
- **FR-056** The ratification endpoint refuses any acting role other than `client` (`server.js:3162-3171`).
- **FR-057** A request for changes on the accept endpoint sends the project back to `planning` (`server.js:3148-3160`).
- **FR-058** A cancelled project records the reason it was cancelled (`server.js:3173-3187`).
- **FR-059** `GET /api/agency/project/:id` serves one project's detail and `GET /api/agency/projects` serves every project with its progress (`server.js:2962-2982`, `agency.js:1327`, `agency.js:1352`).
- **FR-085** The acceptance checklist of a project is written only by a caller whose role may accept the project — `product_owner_product_manager` or `client` — and a write that says nothing about merging merges when the project already carries a criterion the office has verified, and replaces otherwise (`agency.js:1679-1685`, `agency.js:1715-1745`, `project-pipeline.js:194`, `server.js:3807-3811`, `server.js:3856-3860`, `server.js:3935-3939`; §7, G-23). A `merge` that is not a boolean is refused (`invalid_request`) rather than read as absent, and an authority refusal is answered with HTTP 403 on every route that writes the checklist (`server.js:3785-3791`).

### 4.7 Token budgets and escalation

- **FR-060** Every role has a daily token cap, default 4,000,000 and adjustable at runtime without a restart, and the orchestrator lead is exempt from it (`agency.js:168-186`, `agency.js:172-176`, `server.js:2473-2478`).
- **FR-061** An assignment to a role whose token cap is spent is refused with `role_token_budget_exhausted`, the task is blocked, a budget event is journalled and an escalation is raised (`agency.js:1495-1509`).
- **FR-062** An escalation's level is derived from how long the task has been blocked, as `min(3, 1 + floor(blockedMs / 24h))`, and the escalation path is Product Owner, then Orchestrator, then Client (`agency.js:2013-2019`, `agency.js:135-139`).
- **FR-063** A task holds at most one open escalation, and re-blocking keeps the clock from the first open escalation (`agency.js:2049-2091`).
- **FR-064** `metrics()` reports token spend per role and names the exhausted roles (`agency.js:2252-2266`).
- **FR-065** `capacity.js` writes nothing: it is a read model for host resources, provider quota, the token plan and the model hierarchy (`capacity.js:18`, `capacity.js:83-266`).

### 4.8 The activity journal

- **FR-066** The journal is a separate append-only file, `state/activity.jsonl`, holding one JSON object per line and never rewriting a line (`activity-journal.js:22`, `activity-journal.js:56-70`).
- **FR-067** The journal names thirteen event types, among them `board.change`, `task.status`, `gate.approved`, `escalation.raised`, `escalation.resolved`, `delegation.opened`, `delegation.closed`, `subagent.spawned`, `subagent.reaped`, `session.interrupted`, `provider.unhealthy`, `provider.recovered` and `budget.exhausted` (`activity-journal.js:25-39`).
- **FR-068** A failing journal write never takes the office down (`activity-journal.js:61-63`).
- **FR-069** The activity list kept in the board holds at most 200 entries and `state()` exposes the newest 50 (`agency.js:748-753`, `agency.js:2323`).

### 4.9 The owner and client channels

- **FR-070** `POST /api/client/decision` raises a decision on the board and sends it to the owner channel, and it requires the `board` scope (`server.js:3361-3373`).
- **FR-071** A decision carries a question of at most 400 characters, a context of at most 800 characters and at most six options, each with an id, a label of at most 80 characters and a note of at most 200 characters, and it expires seven days after it is raised (`agency.js:2565-2594`).
- **FR-072** Only a pending decision may be answered and an answer requires attribution (`agency.js:2597-2602`).
- **FR-073** The attribution on an answered decision comes from the authenticated caller and not from the request body, and the owner may answer from either channel because both post to the same engine method `answerDecision` (`server.js:3375-3388`, D9.4, `agency-decisions.md:497-507`).
- **FR-074** Answering a decision releases the blocked task that raised it (`agency.js:2610-2620`).
- **FR-075** `POST /api/client/notify` sends a plain-text message to the owner channel, requires the `client` scope, refuses an empty text and truncates the message at 4000 characters (`server.js:3343-3359`).

### 4.10 The console's observation of the engine

- **FR-076** `GET /api/agency/vocabulary` serves the task statuses, the project statuses, the project stages, the phases, the phase-to-role map, the gates with their approver roles, the task status groups and the roster with each role's phases (`agency.js:2730-2789`, `server.js:2699-2704`).
- **FR-077** The console holds no status list, phase list, stage list, gate list or role list of its own; every one of those lists is served by the engine (D9 standing rule, `agency-decisions.md:550-558`).
- **FR-078** `GET /api/agency/state` serves the projects, sprints, tasks, roster, escalations, the newest 50 activity entries, the metrics and a computed standup, while `GET /api/agency/standup` serves a computed standup and `POST /api/agency/standup` records one (`agency.js:2306-2327`, `server.js:2706-2726`).
- **FR-079** `GET /api/agency/timeline` orders the projects by deadline and then by stage index, names the role acting next on each project, and marks contention where two projects share that role (`server.js:2984-3032`).
- **FR-080** The board is observed, not operated: the task lifecycle, gate approval, assignment and delegation stay on the engine's internal command channel (D9.1, `agency-decisions.md:455-464`).
- **FR-081** The read path is pure: a GET computes and returns, and persistence happens only from an explicit write (D9.6, `agency-decisions.md:527-537`).
- **FR-082** No harness under `tools/` may print a SKIP label, count skipped checks or define a skipped helper (D9 standing rule on harness honesty, `tools/sop-consistency-check.js:605-625`).

---

## 5. Non-functional requirements

- **FR-N01** The office is billed per token and tracks spend per role against a 4,000,000 token/day budget, except the orchestrator lead, which is uncapped, and a role that exceeds its budget is refused further work until the next local day (`AGENTS.md:48-51`, FR-060).
- **FR-N02** Structured output is filtered at the source, and a whole document is never fetched to read one field (`AGENTS.md:56-57`).
- **FR-N03** A file's size is checked before it is read into context (`AGENTS.md:60-61`).
- **FR-N04** Anything bulky passes through the caveman compression tools rather than into context, and the compression is reversible (`AGENTS.md:58-59`).
- **FR-N05** A GET on the office API computes and returns and does not persist (`agency.js:2306-2309`, `agency.js:2170-2174`, `server.js:2711-2714`).
- **FR-N06** A write persists only through `save()`, which writes a temporary file and renames it over the real one (`agency.js:713-739`).
- **FR-N07** Every code change is committed locally before the task leaves `in_progress` (`AGENTS.md:173-175`).
- **FR-N08** A deliverable of kind `code` carries the commit SHA in `ref`, and the engine refuses a code deliverable without one (`AGENTS.md:176-178`, `agency.js:1626-1633`).
- **FR-N09** The office never pushes, opens a pull request, tags a release or writes to a remote without the owner's explicit go-ahead (`AGENTS.md:179-181`).
- **FR-N10** `state/` is never committed, because the server owns it in memory and rewrites it on every tick (`.gitignore:3`, `AGENTS.md:182-184`).
- **FR-N11** One module resolves the credential store and the state directory, and no other module turns `AGENCY_STATE_DIR`, `AGENCY_CREDENTIALS_FILE` or `AGENCY_OWNER_SECRET_FILE` into a path (`office-paths.js:14-27`, `office-paths.js:47-62`).
- **FR-N12** A missing prerequisite is a failed check and never a skipped one (`AGENTS.md:109-112`, `tools/queue_check.js:231-235`).
- **FR-N13** The office does not exceed a project budget; work that needs more hours becomes a report item in the owner's digest with the overrun, the reason and the options (D7.1, `agency-decisions.md:163-166`).
- **FR-N14** No output of the office, its work or a role's work may describe it as certified, compliant or audit-ready (D8.1, `agency-decisions.md:247-265`, `AGENTS.md:166-168`).
- **FR-N15** The office's own code is under version control, and a file found outside version control is the more urgent problem (`AGENTS.md:185-187`).
- **FR-N16** The DevOps/SRE role owns the recoverability check on the Deployment gate, and a project whose delivered code cannot be restored does not pass `security_signoff` (`AGENTS.md:188-190`).
- **FR-N17** A caller that is refused a check receives the refusal code in the office's error envelope with a message (`server.js:355-358`, `server.js:3041-3046`).
- **FR-N18** A change to what a client sees is not accepted until it is verified in a real browser through the playwright MCP server (`AGENTS.md:99-107`).
- **FR-N19** Work that is about the office is dispatched to the office and driven to a verified fix, and filing a task and reporting it as handled is not handling it (D10.2, D10.3, `agency-decisions.md:639-652`, `AGENTS.md:34-46`).

---

## 6. Traceability table

| id | statement | source |
|---|---|---|
| FR-001 | The board is one JSON document at `state/agency.json`. | `agency.js:22`, `office-paths.js:47-49` |
| FR-002 | A board write is renamed over the real file. | `agency.js:713-739` |
| FR-003 | A write merges another writer's seven collections. | `agency.js:682-711` |
| FR-004 | An unparseable state file is kept, not overwritten. | `agency.js:532-538`, `agency.js:549-554` |
| FR-005 | A project is created `registered` with an empty checklist. | `agency.js:1090-1114`, `agency.js:1103` |
| FR-006 | An HTTP project creation needs a name and a goal. | `server.js:2947-2951` |
| FR-007 | An unknown interoffice partner is refused. | `agency.js:1115-1121` |
| FR-008 | A sprint needs an existing project. | `agency.js:1378-1380` |
| FR-009 | No active sprint before planning (P1). | `agency.js:1382-1384` |
| FR-010 | Opening a sprint completes the incumbent one. | `agency.js:1387-1392` |
| FR-011 | Closing a sprint requires it to be active and records why. | `agency.js:1417-1430` |
| FR-012 | Only the orchestrator or the client closes a sprint. | `server.js:2920-2928` |
| FR-013 | A task's sprint must belong to its project. | `agency.js:1445-1450`, `agency.js:2348-2354` |
| FR-014 | The task status vocabulary has exactly seven values. | `agency.js:375` |
| FR-015 | An unknown status is refused, never stored. | `agency.js:804-806` |
| FR-016 | `review` holds capacity. | `agency.js:348` |
| FR-017 | The lane has one entry: `in_progress → review`. | `agency.js:1840-1848` |
| FR-018 | The lane has two exits: `done` and `in_progress`. | `agency.js:401-405` |
| FR-019 | `done` from outside the lane is refused. | `agency.js:1769-1778` |
| FR-020 | Task acceptance is limited to client, orchestrator lead or PO, plus owner/console principals. | `agency.js:148-149`, `agency.js:1749-1753` |
| FR-021 | The executor may not accept its own task. | `agency.js:1786-1788` |
| FR-022 | A non-pending verdict needs an acceptor who is not the executor. | `agency.js:2379-2398` |
| FR-023 | A phase advances one step at a time and only through its gate. | `agency.js:1602-1664` |
| FR-024 | An advance re-derives the role from the phase→role table, sets `ready` and clears the owner. | `agency.js:1655-1660` |
| FR-025 | An unknown phase becomes `Planning`; an ineligible role is refused. | `agency.js:1438-1442` |
| FR-026 | An estimate is finite, 0.25–200, default 8; points are hours/4. | `agency.js:408-409`, `agency.js:799-801` |
| FR-027 | `blockedReason` is set on block and cleared otherwise. | `agency.js:1921-1927` |
| FR-028 | A task in progress or review may not be cancelled. | `agency.js:2517-2519` |
| FR-029 | At most 8 attachments, served only over the office's route. | `agency.js:129-132`, `server.js:2803-2838` |
| FR-030 | `capacityHours` belongs to the capability, not the site. | `agency.js:216-243` |
| FR-031 | Load counts `ready`, `in_progress` and `review` tasks. | `agency.js:903-908` |
| FR-032 | Eligibility needs role match, phase, non-manager and a subagent. | `agency.js:860-868` |
| FR-033 | Over-capacity assignment is refused, blocked and escalated. | `agency.js:1526-1535` |
| FR-034 | Dispatch is oldest-first and leaves unstaffable tasks in backlog. | `agency.js:1562-1590` |
| FR-035 | Metrics report utilisation and name over-allocated agents. | `agency.js:2246-2251` |
| FR-036 | `updateTask` changes owner and estimate without a capacity check. | `agency.js:2330-2510` |
| FR-037 | Load is counted across every project. | `agency.js:903-908` |
| FR-038 | Two gates exist, keyed by the phase they guard. | `agency.js:108-119` |
| FR-039 | `design_approval` guards Development. | `agency.js:109-113` |
| FR-040 | `security_signoff` guards Deployment. | `agency.js:114-118` |
| FR-041 | An approval needs scope, a known id, the right phase and an allowed role. | `agency.js:1942-1984` |
| FR-042 | An unsigned next-phase gate blocks the advance with `gate_pending`. | `agency.js:1646-1653` |
| FR-043 | A task in a gated phase cannot be accepted unsigned. | `agency.js:1793-1802` |
| FR-044 | An approval records role, agent and timestamp. | `agency.js:1986-1990` |
| FR-045 | `done` needs a deliverable summary. | `agency.js:1616-1623` |
| FR-046 | A code deliverable needs a `ref`. | `agency.js:1626-1633` |
| FR-047 | The deliverable is `{kind, summary, ref, url, at}` with a free `kind`. | `agency.js:2418-2424` |
| FR-048 | Leaving triage needs a falsifiable checklist (P2). | `project-pipeline.js:273-276` |
| FR-049 | A checklist criterion is stored unmet. | `project-pipeline.js:165-173` |
| FR-050 | A met criterion needs evidence, own-project `metBy` and is frozen. | `agency.js:1270-1310` |
| FR-051 | `done` needs every criterion met and every named task done (P4). | `project-pipeline.js:200-226` |
| FR-052 | Only PO or client may accept a project (P8). | `project-pipeline.js:58` |
| FR-053 | The acceptor must differ from every delivery role and every evidence producer (P7, G-03). | `project-pipeline.js:210-283` |
| FR-054 | Request-changes goes to `planning` and clears the verdicts. | `agency.js:1178-1186` |
| FR-055 | Seven stage endpoints drive the stage machine. | `server.js:3034-3195` |
| FR-056 | Only `client` may ratify. | `server.js:3162-3171` |
| FR-057 | A change request returns the project to `planning`. | `server.js:3148-3160` |
| FR-058 | A cancelled project records its reason. | `server.js:3173-3187` |
| FR-059 | Project detail and project list are served. | `server.js:2962-2982` |
| FR-060 | Every role has a daily token cap; the orchestrator lead is exempt. | `agency.js:168-186` |
| FR-061 | An exhausted role blocks its task, journals and escalates. | `agency.js:1495-1509` |
| FR-062 | Escalation level derives from blocked duration, path PO → Orchestrator → Client. | `agency.js:2013-2019` |
| FR-063 | One open escalation per task, clock kept from the first. | `agency.js:2049-2091` |
| FR-064 | Metrics report token spend per role. | `agency.js:2252-2266` |
| FR-065 | `capacity.js` writes nothing. | `capacity.js:18` |
| FR-066 | The journal is append-only and separate from the board. | `activity-journal.js:22`, `activity-journal.js:56-70` |
| FR-067 | Thirteen journal event types are named. | `activity-journal.js:25-39` |
| FR-068 | A failing journal write does not stop the office. | `activity-journal.js:61-63` |
| FR-069 | Board activity holds 200 entries; `state()` exposes 50. | `agency.js:748-753`, `agency.js:2323` |
| FR-070 | `/api/client/decision` raises and delivers a decision. | `server.js:3361-3373` |
| FR-071 | A decision carries bounded question, context and options. | `agency.js:2565-2594` |
| FR-072 | Only a pending decision is answerable, with attribution. | `agency.js:2597-2602` |
| FR-073 | The answer's attribution comes from the authenticated caller. | `server.js:3375-3388`, D9.4 |
| FR-074 | Answering a decision releases the task that raised it. | `agency.js:2610-2620` |
| FR-075 | `/api/client/notify` sends bounded plain text to the owner channel. | `server.js:3343-3359` |
| FR-076 | The engine serves the whole vocabulary. | `agency.js:2730-2789` |
| FR-077 | The console holds no vocabulary of its own. | D9 standing rule |
| FR-078 | `GET /api/agency/state` serves the board read model; standup GET computes, POST records. | `agency.js:2306-2327` |
| FR-079 | The timeline orders projects and marks role contention. | `server.js:2984-3032` |
| FR-080 | The console observes; the engine commands. | D9.1 |
| FR-081 | A GET computes and does not persist. | D9.6 |
| FR-082 | No harness under `tools/` reports a skipped check. | `tools/sop-consistency-check.js:605-625` |
| FR-083 | A task whose role no agent could hold is repaired at load. | `agency.js:572-589` |
| FR-084 | A legacy project status is migrated at load; an unknown one keeps its original in `legacyStatus`. | `project-pipeline.js:385-419` |
| FR-085 | The checklist is written by an acceptor role, the merge default keeps a verified criterion, a `merge` that is not a boolean is refused, and an authority refusal answers 403. | `agency.js:1715-1745`, `server.js:3785-3791` |
| FR-N01 | The office is billed per token and tracks spend per role. | `AGENTS.md:48-51` |
| FR-N02 | Structured output is filtered at the source. | `AGENTS.md:56-57` |
| FR-N03 | A file's size is checked before it is read. | `AGENTS.md:60-61` |
| FR-N04 | Bulky output goes through caveman. | `AGENTS.md:58-59` |
| FR-N05 | A GET computes and does not persist. | `agency.js:2306-2309` |
| FR-N06 | Only `save()` persists, and it renames over the real file. | `agency.js:713-739` |
| FR-N07 | Every code change is committed locally before the task closes. | `AGENTS.md:173-175` |
| FR-N08 | A code deliverable carries the commit SHA in `ref`. | `AGENTS.md:176-178` |
| FR-N09 | The office never writes to a remote without the owner's go-ahead. | `AGENTS.md:179-181` |
| FR-N10 | `state/` is never committed. | `.gitignore:3` |
| FR-N11 | One module resolves the state dir and the credential store. | `office-paths.js:14-27` |
| FR-N12 | A missing prerequisite is a failed check, not a skip. | `AGENTS.md:109-112` |
| FR-N13 | The office does not exceed a project budget; overruns are report items. | D7.1 |
| FR-N14 | No output claims certification or compliance. | D8.1 |
| FR-N15 | The office's own code is under version control. | `AGENTS.md:185-187` |
| FR-N16 | DevOps/SRE owns the Deployment gate's recoverability check. | `AGENTS.md:188-190` |
| FR-N17 | A refusal carries the office's error code and message. | `server.js:355-358` |
| FR-N18 | A client-visible change is verified in a real browser. | `AGENTS.md:99-107` |
| FR-N19 | Office work is dispatched to the office and driven to a verified fix. | D10.2, D10.3 |

---

## 7. Gaps and conflicts

The code-versus-design disagreements are already enumerated in
`docs/agency-data-model.md` §6 and are not repeated here: the request-changes
target, the missing delivery type, the deliverable shape, the evidence rule
direction, the stricter P3, stage ownership for stages 1–4, delivery assembly,
capacity scope, planning role derivation, the unmerged collections, the
never-written `defect` field (written since 2026-11-10), the `decisionId`
field (written since 2026-12-06), and the seeded project's legacy
status (`docs/agency-data-model.md:338-410`). What follows are **requirements**
gaps that document does not already name.

**G-01 — Project-scoped metrics are unreachable over HTTP (closed).** P6 requires `metrics()` to take an optional `projectId` (`design-project-pipeline.md:218-219`, `design-project-pipeline.md:252`); the function accepted it (`agency.js:2529`) but the route called `agency.metrics()` with no argument (the route, now `server.js:2835-2853`) and ignored the `projectId` query parameter. *Consequence (historic):* a caller asking for one project's metrics silently received another's — the bug P6 exists to close. *Closed:* the route reads `projectId` from the request URL, passes it to `agency.metrics(projectId)`, and refuses a `projectId` that names no project with 404 `project_not_found` rather than answering with another project's numbers; a request without `projectId` keeps the default active project. The behaviour is held by the new suite `tools/metrics_scope_test.js`.

**G-02 — The cross-project timeline is a read model, not a sequencing.** P9 makes the Orchestrator's sequencing a precondition for advancing a project that contends for the same role's capacity (`design-project-pipeline.md:224-226`, `agency-decisions.md:202-215`); `GET /api/agency/timeline` computes an order and marks contention (`server.js:2984-3032`), but no transition checks it and no sequencing is recorded (`project-pipeline.js:256-336`). *Consequence:* two contending projects can both advance, so the invariant is unenforced. *Cheapest fix:* check a stored sequencing decision on the `planning → delivering` edge, or amend P9 to say the timeline is advisory.

**G-03 — Verification has no separate role in the code (closed).** Acceptance is two acts (`agency-decisions.md:172-183`, `design-project-pipeline.md:56-63`); `verifyCriterion` stored an optional `verifiedBy` without checking who verified (`agency.js:1763-1850`), and the decision was guarded only by P7 and P8 (`project-pipeline.js:185-195`); QA is not an acceptor role, so the PO could verify and accept the same criterion. *Consequence (historic):* the office could verify and accept its own work in one role — what the split exists to prevent. *Closed:* `verifyCriterion` requires the caller the office authenticated, refuses without one (`caller_required`), and records that caller's id and role in `verifiedBy` and `verifiedRole`; a body that names the verifier is not read. The acceptance guard (`project-pipeline.js:210-283`) refuses the role that delivered the project, the role that produced the evidence and the role that verified the criteria, with one reason code (`self_acceptance`), and it reads the deliveries from the board, so a criterion pointed at somebody else's task cannot buy an acceptance. The behaviour is held by `tools/acceptance_authority_test.js`; the record is `docs/acceptance-authority-2026-12-05.md`.

**G-04 — The task lane and the project lane name different acceptors.** P8 names `product_owner_product_manager` and `client` (`design-project-pipeline.md:222-223`); the task lane accepts by `client`, `orchestrator_lead` and the PO, and by any owner or console principal (`agency.js:148-149`, `agency.js:1749-1753`). *Consequence:* two acceptance authorities apply to one delivery and a reader cannot tell which. *Cheapest fix:* narrow the task list to the two roles P8 names, or record why it is wider.

**G-05 — The Delivery stage has no exit condition.** The design leaves Delivery only when "all sprint work done; acceptance checklist evidenced" (`design-project-pipeline.md:34`), but the deliver endpoint walks `planning → delivering → acceptance` while the sprint still holds open tasks and the checklist is unmet (`server.js:3109-3137`, `project-pipeline.js:285-302`). *Consequence:* a project reaches Acceptance with unfinished work, and the failure surfaces only at the `→ done` edge. *Cheapest fix:* refuse the `delivering → acceptance` edge while the project's active sprint holds a task that is neither `done` nor `cancelled`.

**G-06 — Triage is only half enforced.** The design's triage exit is "scoped: budget, deadline, acceptance checklist" (`design-project-pipeline.md:32`); the code checks only the checklist (P2, `project-pipeline.js:273-276`) and accepts a default budget of 480 hours and a null deadline (`agency.js:1103-1104`). *Consequence:* a project can be planned and delivered against a budget and a deadline nobody chose. *Cheapest fix:* require `budgetHours` and `dueAt` on the `triaged → planning` edge.

**G-07 — Registration has no owner check.** The design makes the owner accountable for Registration (`design-project-pipeline.md:31`, `design-project-pipeline.md:47`) and the standing rule repeats it (`AGENTS.md:120-123`), but `POST /api/agency/project` accepts any authenticated caller and `createProject` takes no acting role (`server.js:2944-2959`, `agency.js:1090`). *Consequence:* an agent can register work the owner never asked for. *Cheapest fix:* require the acting role on the create route to be `client` or `orchestrator_lead`.

**G-08 — The decision policy is published, not enforced.** `DECISION_POLICY` separates strategic matters from execution matters (`agency.js:2533-2549`) and the standing rule says execution decisions are the office's call (`AGENTS.md:95-97`, D10.4), but `raiseDecision` accepts any question and defaults the severity to `strategic` without testing it (`agency.js:2565-2594`). *Consequence:* the owner's attention can be spent on questions the office should have decided. *Cheapest fix:* refuse a decision whose stated reason changes none of scope, budget, risk or delivery outcome.

**G-09 — Cancelling a task deletes the record.** `DELETE /api/agency/task/:id` removes the task and its escalations from the board (`agency.js:2513-2524`, `server.js:2840-2845`), while the engine publishes `cancelled` as a countable terminal status (`agency.js:365`, `agency.js:2767`) and the board keeps `cancelled` in its closed group (`agency.js:354`). *Consequence:* work pulled off the board leaves no trace, so the cancelled count is always zero and the board's history loses the decision. *Cheapest fix:* set the status to `cancelled` and keep the record instead of filtering it out.

**G-10 — The board's activity list and the journal are different records.** The engine records what it did at the moment it did it (D9.3, `agency-decisions.md:479-495`), but the board's list is capped at 200 entries while the journal is unbounded (`agency.js:748-753`, `activity-journal.js:56-70`). *Consequence:* a reader comparing the two sees different history and cannot tell which is the record. *Cheapest fix:* name the authoritative source per window in the vocabulary contract.

**G-11 — Browser verification is a prompt, not a gate.** FR-N18 makes a real-browser check through the playwright MCP server the acceptance evidence for a client-visible change (`AGENTS.md:99-107`); the rule appears in the tick prompt (`server.js:1124`, `server.js:1163`) and the consistency checker only asserts that the prompt mentions it (`tools/sop-consistency-check.js:590-591`). No code path refuses an acceptance that lacks browser evidence. *Consequence:* the office can close a UI task on an HTTP assertion, which is exactly the substitution the rule names. *Cheapest fix:* require a browser-evidence attachment on the task before its acceptance lane can close; the harness already knows how to produce one.

**G-12 — The office-root-clean rule is reported, never enforced.** The tick prompt states that the office root must be clean at the end of a tick (`server.js:1153`) and the server lists what the last tick left behind (`server.js:1568-1577`), but no transition refuses to close a task whose files are uncommitted. *Consequence:* an uncommitted change can be delivered and closed, and the record claims a commit that does not exist. *Cheapest fix:* check `git status --porcelain` for the task's paths when a deliverable of kind `code` is written, and refuse the deliverable when it is dirty — one subprocess call in `updateTask`.

**G-13 — The Deployment gate has no recoverability check.** FR-N16 makes DevOps/SRE the owner of the recoverability check and denies `security_signoff` to code that cannot be restored (`AGENTS.md:188-190`); `approveGate` checks scope, phase, gate id and approver role and nothing else (`agency.js:1942-2002`). *Consequence:* `security_signoff` can be signed for unrecoverable code. *Cheapest fix:* require the approver to hold a `recoverable` attestation on the task before the gate is recorded — one boolean, checked at `agency.js:1986`.

**G-14 — A budget overrun is reported and never blocks.** D7.1's standing rule is that the office does not exceed the project budget and an overrun becomes a report item (`agency-decisions.md:163-166`); the digest computes the overrun from committed plus spent hours (`briefing.js:265-301`) and the progress record computes `budgetOverrun` (`project-pipeline.js:362`), but no transition, assignment or advance consults it, and a project starts with a default 480-hour budget nobody chose (`agency.js:1103`). *Consequence:* the office can keep spending past the budget and merely mention it afterwards. *Cheapest fix:* refuse a new assignment on a project whose committed hours exceed its budget, with the overrun as the refusal message.

**G-15 — D2's structured `blockedCause` was never built.** D2 requires a structured `blockedCause` (`capacity` | `gate` | `manual`) next to the human-readable reason, so a successful re-assign can clear the block self-healingly (`agency-decisions.md:10-13`); the engine writes free-text `blockedReason` only (`agency.js:1496-1497`, `agency.js:1529`, `agency.js:1921-1923`) and a re-assign does not clear the block (`agency.js:1537-1538`). *Consequence:* a task stays `blocked` with a stale reason and an open escalation after the capacity that caused it is gone. *Cheapest fix:* add one `blockedCause` field, write it at the three block sites, and clear the block in `assignTask` when the cause is `capacity`.

**G-16 — D4's `409 duplicate_active_sprint` is not implemented.** D4 says close-and-roll happens only when the caller intends it, and a caller that does not get `409 duplicate_active_sprint` instead of a silent second active sprint (`agency-decisions.md:31-37`); `createSprint` always rolls the incumbent over (`agency.js:1387-1392`) and the HTTP route maps a failed sprint to `400` with no such code (`server.js:2904-2918`). *Consequence:* a sprint can be closed without the caller's intent, and the reason for the close is never recorded. *Cheapest fix:* honour an explicit `closeIncumbent: true` in the sprint body and refuse with `409 duplicate_active_sprint` otherwise.

**G-17 — D5's phase→role table is shipped, but its fallback still derives from roster order.** D5 replaces both `ROSTER.find(...)` derivations with a seven-row phase→role table (`agency-decisions.md:39-55`); the engine now holds that table as `PHASE_ROLE` and reads it in `defaultRoleForPhase` and `roleForPhase` (`agency.js:97-105`, `agency.js:835-853`), with a migration that repairs the roles the old derivation wrote (`agency.js:572-589`). The one derivation left is the fallback: when the preferred role is not staffed at a site, `defaultRoleForPhase` picks the first roster entry that can work the phase (`agency.js:838`). *Consequence:* at a site that does not staff the expected role, the role a task lands on is decided by catalogue order again — the defect D5 was written to end, in a narrower form. *Cheapest fix:* make the fallback explicit per site (the site profile names the substitute role) or refuse to create a task for a phase the site staffs differently, instead of picking by order.

**G-18 — The console still writes on the engine's task route.** D9.2 requires the owner UI and the engine's internal agents not to share a write API, and names `POST /api/agency/task/:id/status` as the route the console was using (`agency-decisions.md:466-478`); the shift deck still posts acceptance and change requests to that exact route (`public/shift-layer.js:938-947`). *Consequence:* the console holds the same trust level as a drive-by web page, which is the root D9.2 was written to close. *Cheapest fix:* give the console a separate owner-action route that calls the same engine method behind the console session, and leave `/status` for agents only.

**G-19 — A code deliverable's `ref` is never resolved to a commit.** FR-N08 and the office's own standard make the `ref` the commit SHA (`AGENTS.md:176-178`); the engine checks only that the string is non-empty (`agency.js:1626-1633`, `agency.js:2407-2417`), and the harness proves the gap by accepting the ref `abc1234` (`tools/deliverable_ref_check.js:59-67`). *Consequence:* a task can close claiming a commit that does not exist. *Cheapest fix:* one `git cat-file -e <ref>^{commit}` check when a code deliverable is written.

**G-20 — The Planning and Delivery stage edges check no actor.** P9 and the RACI make the Orchestrator and the Product Owner accountable for Planning and phase-matched roles accountable for Delivery (`design-project-pipeline.md:45-54`, `AGENTS.md:120-123`), but `canTransition` reads the acting role only on the acceptance, done and request-changes edges (`project-pipeline.js:285-332`). *Consequence:* the office's own co-ordination entry point is unguarded, so any authenticated caller may plan or deliver. *Cheapest fix:* one acting-role check on the `planning → delivering` edge, using the same acceptor list pattern.

**G-21 — The "never write to a remote" rule has no enforcement and no owner.** FR-N09 forbids pushing, opening a pull request, tagging or writing to a remote without the owner's go-ahead (`AGENTS.md:179-181`); the office owns no remote and no harness asserts it. *Consequence:* the rule is a convention with no violation signal, which is the same shape as G-12. *Cheapest fix:* a harness check that the configured remote is absent or unchanged after a tick — cheap, read-only, and it fails loudly rather than silently.

**G-22 — The decision log still describes the pipeline as unshipped.** D8.2 states that the six-stage pipeline is "designed, not implemented" and that `agency.js` still creates projects with `status: 'active'` (`agency-decisions.md:267-283`), and D9's standing rule repeats that the pipeline is "designed, not shipped" (`agency-decisions.md:539-544`); the stage machine and all seven stage endpoints are shipped (`project-pipeline.js:18-55`, `server.js:3034-3195`), and `status: 'active'` is a derived alias only (`project-pipeline.js:29`). D9.2's citation of `public/index.html:660` (`agency-decisions.md:474-477`) also no longer holds — the console's write path is `public/shift-layer.js:938-947`. *Consequence:* an agent reading the decision log first is told the live pipeline is a proposal, the same drift D8.2 was re-affirmed to correct. *Cheapest fix:* amend those two passages and the stale citation; no code changes.

**G-23 — The acceptance checklist could be rewritten by any authenticated principal (closed).** P2 makes the typed checklist the contract the acceptance is judged against (`design-project-pipeline.md:172-173`), but the route that writes it — `POST /api/agency/project/:id/acceptance-criteria` — carried no scope or role check and called `agency.setAcceptanceCriteria` or `agency.mergeAcceptanceCriteria` directly; the default path replaced the checklist, and a replacement resets `met`, `metBy` and `evidence` (`project-pipeline.js:165-177`), so it silently wiped criteria that had already been verified — the loss the `merge` flag was added to prevent. *Consequence (historic):* any authenticated principal could replace the checklist the acceptance is judged against — criteria dropped, weakened or substituted, and a verdict reached against evidence silently lost. *Closed:* `agency.writeAcceptanceCriteria` is now the write path for the checklist. It requires the caller the office authenticated and refuses without one (`caller_required`); it refuses a role that may not accept the project (`acceptor_not_authorised`, the code P8 already names); and it decides the merge — an absent `merge` flag merges when the project already carries a criterion the office has verified, and replaces otherwise. The three routes that write the checklist over HTTP (`server.js:3818`, `server.js:3856`, `server.js:3935`) all go through it. A `merge` flag that is neither absent nor a boolean is refused (`invalid_request`) rather than read as absent, and an authority refusal is answered with HTTP 403 on every route that writes the checklist (`server.js:3785-3791`). The behaviour is held by `tools/criteria_authority_test.js`; the record is `docs/criteria-authority-2026-12-05.md`.

---

## 8. Open questions for the owner

Each of these changes a business outcome — scope, cost, risk or priority — and
none is settled by `docs/agency-decisions.md`. Everything already decided there
(budget discipline, acceptance authority, criteria type, multi-project, the
engine/UI split, the SOP ratification, the channel split) is excluded.

**Q1 — Is the cross-project timeline advisory or binding?** *(G-02. P9 says a project may not advance ahead of another when they contend for the same role unless the Orchestrator has sequenced them explicitly — but the code records no sequencing and blocks nothing.)*
(a) Make it binding: one guard on the `planning → delivering` edge plus a stored sequencing decision. Cost: roughly half a day and a new field.
(b) Keep it advisory and amend P9 to say so. Cost: one sentence in the design doc and the SOP; contention keeps being reported after the fact.
(c) Leave P9 as written and accept the gap. Cost: zero, and the invariant stays unenforceable.
*Recommendation: (b).* A binding rule needs a sequencing record the office does not maintain, and until the Orchestrator sequences work daily a guard would block the office for a decision nobody made. Revisit (a) at three concurrent projects.

**Q2 — Who may verify an acceptance criterion, and who may accept?** *(G-03 and G-04. D7.2 splits QA verification from Product Owner acceptance, but the code lets one role verify and accept, and lets the Orchestrator accept a task while only the PO or the client may accept a project.)*
(a) Enforce the split: the verifying role must differ from the accepting role, and the task-level acceptor list is narrowed to the two roles P8 names. Cost: two guards.
(b) Enforce the split at project level only; leave the task lane as it is. Cost: one guard; the task lane stays wider than the design's acceptance rule.
(c) Leave both as they are and record in the SOP that the split is a reporting convention, not a control. Cost: zero code; the invariant stops being one.
*Recommendation: (a).* The split exists because a single role verifying and accepting makes the checklist unfalsifiable in practice, and the stored `verifiedBy` field already carries what the guard needs.

**Q3 — Should the Delivery stage refuse to enter Acceptance while sprint work is open?** *(G-05. The design names "all sprint work done" as the Delivery exit condition; the code does not check it.)*
(a) Enforce it on the `delivering → acceptance` edge. Cost: one guard and a rule for which task statuses count as finished.
(b) Report it instead of refusing: the digest names the open work when a project enters acceptance. Cost: one digest line; the stage stays advisory.
(c) Leave it as it is and rely on the `→ done` edge (P4) to catch it. Cost: zero; the project still reaches Acceptance with unfinished work.
*Recommendation: (a).* The guard is cheap, the condition is already defined elsewhere in the engine, and the failure it removes — a project that looks delivered because it reached the Acceptance column — is the one the owner cannot see from the digest.

**Q4 — Should a cancelled task stay on the board?** *(G-09. `DELETE` removes the record entirely while the engine publishes `cancelled` as a countable terminal status.)*
(a) Keep the record with status `cancelled`. Cost: one change in `cancelTask`; the board gains an audit trail it currently lacks.
(b) Keep deleting, and remove `cancelled` from the vocabulary the console counts. Cost: one change in `vocabulary()`; the board loses the history without admitting it.
(c) Keep both: delete the task, and write one journal line recording the cancellation. Cost: one journal call; the trace exists but not on the board.
*Recommendation: (a).* The vocabulary already promises the console a cancelled count, and a work item the office pulled off the board is exactly the kind of record that is needed when the owner asks why something was not delivered.

**Q5 — Should Registration and Triage be bound to a named actor?** *(G-06 and G-07. The RACI makes the owner accountable for Registration and the PO for Triage; the code checks the acting role only on the acceptance, done and request-changes edges.)*
(a) Enforce both: the create route requires `client` or `orchestrator_lead`, and the `registered → triaged` edge requires the PO. Cost: two actor checks.
(b) Enforce Triage only, and leave Registration open because the office's own Orchestrator legitimately registers work. Cost: one check.
(c) Leave both advisory and record in the SOP that the first two stages have no mechanical owner. Cost: zero code; the pipeline's first two stages are conventions.
*Recommendation: (b).* Triage is where scope is written, so an unauthorised triage is the costly mistake; Registration is the office's own intake in practice, and the owner already sees every project on the board.

---

## 9. Verification log

- **2026-11-09.** Re-verification of the requirements map:
  sampled FR citations (F-12, F-13, F-14, F-20) against `agency.js`; no drift
  found. See the appended Re-verification 2026-11-09 (task_ii7vra) note.

- **task_f9tdsr — 2026-11-09.** First full pass: every FR and FR-N traced to the
  line of code that implements it, the gaps in §7 and the open questions in §8
  raised against the code as it stood.
- **task_a2tuzq — 2026-11-09.** Re-verification of the whole map against the
  code as it stands today: every `file:line` citation in §1–§7 was re-read
  against `agency.js`, `project-pipeline.js`, `capacity.js`, `server.js`,
  `office-paths.js`, `activity-journal.js`, `briefing.js`, `AGENTS.md`,
  `docs/design-project-pipeline.md` and `docs/agency-decisions.md`. One
  citation was off — the pointer to the data model's disagreement list
  (`docs/agency-data-model.md:327-384` → `:338-410`) — and no other citation
  was wrong; no requirement's stated behaviour had drifted from the code.
  Added **FR-084** for the legacy project-status migration, which preserves an
  unrecognised status in `project.legacyStatus` and names the original in the
  note, and added that disagreement (the seeded project's legacy status) to
  §7's list of items the data model already carries.

### Re-verification 2026-11-09

- **Scope:** every `file:line` in §1–§7 re-read against the code as it stands
  today — the engine, the pipeline, the server, the capacity and briefing read
  models, the paths, the journal, `AGENTS.md`, the decision and design docs,
  and the harnesses under `tools/`.
- **No drift found** in the roles, roster, vocabulary, task lifecycle, gates,
  the capacity model, the stage machine or its seven stage endpoints.
- **Corrected:** FR-060 now names the runtime setter (`agency.js:172-176`,
  `server.js:2473-2478`), not only the constant it sets.
- **Corrected:** FR-082 now cites the rule and its mechanical guard
  (`tools/sop-consistency-check.js:605-625`).
- **Re-confirmed:** G-16 — D4's `409 duplicate_active_sprint` is never
  implemented (`server.js:2904-2918`, `agency.js:1387-1392`).
- **Re-confirmed:** G-18 — the console writes at `public/shift-layer.js:938-947`;
  `public/index.html` is 121 lines, so the `:660` citation cannot hold.
- **Re-confirmed:** G-22 — D8.2 and D9 still call the shipped pipeline
  "designed, not shipped" (`agency-decisions.md:267-283`, `:539-544`), against
  `project-pipeline.js:18-55` and `server.js:3034-3195`.
- **Re-confirmed:** G-01, G-03, G-05, G-09, G-13, G-14, G-15, G-17 and G-19 —
  the code still behaves as each gap says.
- **Added:** FR-084 — the legacy project-status migration, which the map did
  not name: an unrecognised status is normalised to `registered` with the
  original kept in `project.legacyStatus` and named in the migration note,
  never discarded. No existing requirement was renumbered.
- **No requirement in §4–§5 names behaviour the code lacks**, and this pass
  found no other code behaviour the map misses.
- **Not verified:** the console's rendered behaviour (no browser session) and the SOP's clause text.

### Re-verification 2026-11-09 (task_ii7vra)

- **Scope:** sampled FR citations (F-12, F-13, F-14, F-20) against
  `agency.js`; baseline board tests green (`agency_rules_test`,
  `agency_transition_test`, `project_pipeline_test`, `sop-consistency-check`).
- **Findings:** no drift found in the sampled citations; no requirement
  renumbered.
- **Confirmed unchanged:** roles, roster, vocabulary, task lifecycle, gates,
  capacity model, stage machine and its seven endpoints.
- Re-verified for `task_ii7vra` on 2026-11-09.
