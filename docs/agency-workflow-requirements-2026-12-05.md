# Agency Workflow & Requirements Map — Virtual Office

**Status:** `[final]` — 2026-12-05 · Business Enablement · task *Map agency workflow & requirements*
**Supersedes:** the `[analysed]` draft of the same date. Every correction made in this
finalisation pass is listed in §7.1.

---

## 0. What this document is

This is the **workflow map**: how a piece of work travels from an ask to an accepted
delivery, who owns each step, and what a reader can check to know the step really
happened. It **complements** `docs/agency-requirements.md` (the requirements register,
`FR-001` … `FR-084`) rather than repeating it: where a rule appears in both, this
document cites the register's `FR` id and adds the walk, the stage/phase join and the
gate mechanics the register does not carry. It is not a third source of truth — it is
an index into the ones that are.

**Precedence.** `agency.js` and `project-pipeline.js` are the mechanism;
`docs/agency-decisions.md` is the authority; `docs/sop-virtual-office.md` is the
procedure; `docs/role-guidelines.md` is role detail (`AGENTS.md:380-391`,
*Procedure (in force)* — the SOP and the guidelines are **ratified** (owner decision
D8, 2026-10-26; re-affirmed 2026-10-30), so their clauses bind and their status
markers say which clauses are shipped). Where this document records a conflict, it
records **both** and says which one the code follows.

**Citation style.** `agency.js:2200` is a line in the office root; `sop §4.3a` a
clause in `docs/sop-virtual-office.md`; `D7.2` a decision in
`docs/agency-decisions.md`; `FR-016` a requirement and `G-05` a gap in
`docs/agency-requirements.md`; `design §2` is `docs/design-project-pipeline.md`.

**Naming.** Design §2 and the register name the office's principal **Owner**; the
engine's matrix role for that person is `client`. This document writes *Owner
(`client`)* the first time it matters and uses `client` in code contexts.

### 0.1 Sources read for this map

- `agency.js` — `PHASES` (88), `PHASE_ROLE` (100), `GATES` (111), `ESCALATION_PATH` (138),
  `ACCEPTOR_ROLES`/`ACCEPTOR_KINDS` (151-152), `CAPABILITIES` (243), `OPEN_STATUSES` (375),
  `STATUSES` (402), `STATUS_TRANSITIONS` (428), `roleEligibleForPhase` (1187),
  `agentEligibleForTask` (1232), `loadFor` (1279), `workload` (1318), `createProject` (1475),
  `transitionProject` (1524), `setAcceptanceCriteria` (1588), `mergeAcceptanceCriteria` (1614),
  `verifyCriterion` (1642), `createTask` (1854), `assignTask` (1908), `dispatchBacklog` (1984),
  `advanceTask` (2024), `isAcceptor` (2182), `isExecutor` (2189), `checkStatusTransition` (2200),
  `setTaskStatus` (2328), `approveGate` (2394), `deriveEscalationLevels` (2465),
  `recordEscalation` (2501), `metrics` (2624), `state` (2810), `raiseDecision` (3078)
- `project-pipeline.js` — `PROJECT_STATUSES` (18), `PROJECT_TRANSITIONS` (37),
  `isLegalTransition` (77), `isFalsifiableCriterion` (100), `validateChecklist` (138),
  `normaliseCriterion` (165), `wouldSelfAccept` (181), `isAcceptorAuthorised` (190),
  `checkDoneGates` (200), `checkNoActiveSprintBeforePlanning` (232), `canTransition` (256),
  `projectProgress` (342)
- `server.js` — `POST /api/agency/project` (3681), `GET …/projects` (3715),
  `GET …/timeline` (3721), stage endpoints `POST …/project/:id/{triage,acceptance-criteria,
  handoff,plan,deliver,verify,accept,ratify,cancel}` (3785-3924), `GET …/workload` (3465),
  `POST …/advance` (3499), `POST …/approve` (3515), `GET …/state` (3410)
- `deliverable-ref.js` — `REASON` (78), `resolveRef` (267); `briefing.js` — `budgetReport` (279)
- `docs/sop-virtual-office.md` §2.1, §3.1-§3.5.6, §4.1-§4.6, §5.2-§5.6, §7.1-§7.3, §11, §11A, §12, §13
- `docs/role-guidelines.md` — R-01 Orchestrator (§8, §13), R-03 Product Owner (§7), R-10 QA (§8, §13), R-11 NetSec (§8)
- `docs/agency-decisions.md` §D7.1-§D7.4, §D8.3, §D10, *Security sign-off verdict*; `docs/design-project-pipeline.md` §2, §4, §5, §7
- `docs/agency-requirements.md` (64 KB) was **grepped** for the `FR`/`G`/`Q` ids cited here, not read end to end.

---

## 1. The workflow as a walk

### 1.1 Two clocks run at once

The office runs two independent lifecycles, and conflating them is the most common
misreading of its board.

| Clock | Vocabulary | Owner of the vocabulary | What it decides |
|---|---|---|---|
| **Task phase** — 7 steps | `Planning, Analysis, Design, Development, Review, Deployment, Operations` (`agency.js:88`) | `agency.js` `PHASES` | *Who may own the work.* A role may own a task only in a phase it is eligible for (`agency.js:1187`; sop §4.1). |
| **Project stage** — 6 steps | `registered, triaged, planning, delivering, acceptance, done` (+ terminal `cancelled`) (`project-pipeline.js:18`) | `project-pipeline.js` | *Whether the delivery may be accepted.* A project moves only along the legal edges of `PROJECT_TRANSITIONS` (`project-pipeline.js:37`; sop §3.5.2). |

A **task** is the unit of delivery; a **project** is the unit of acceptance
(`docs/agency-requirements.md` §3). One project carries many tasks, each at its own
phase, and the project's stage says where the *project* is, not where its tasks are.

### 1.2 The seven phases — what enters, what leaves

| # | Phase | Enters with | Leaves with | What moves it | Gate on entry |
|---|---|---|---|---|---|
| 1 | **Planning** | A scoped project and a sprint | Sized tasks with an estimate and an owning role | `createTask` (`agency.js:1854`) | — |
| 2 | **Analysis** | Inputs available | Findings recorded | `advanceTask` (`agency.js:2088`) | — |
| 3 | **Design** | Design intent agreed | Design artifacts produced | `advanceTask` | — |
| 4 | **Development** | `design_approval` signed | Code, unit tests, a `deliverable` | `advanceTask` | `design_approval` |
| 5 | **Review** | Build complete | QA verdict, NetSec/SOC verdict | status write `in_progress → review` (`agency.js:2278`) | — |
| 6 | **Deployment** | `security_signoff` signed | Released, rollback plan known | `advanceTask` | `security_signoff` |
| 7 | **Operations** | Released | Runbook, monitoring, SLA | `advanceTask` closes the task (`agency.js:2067`) | — |

The phase drives **eligibility, not the logical order of the work** (sop §4.2): a
foundational task whose only eligible role is Development-only is created in
Development and is correct, not anomalous (sop §4.2). `PHASE_ROLE` (`agency.js:100`)
names the role the office *expects* per phase and is the engine's own constant, not a
derivation from roster order (`D5`).

### 1.3 The six stages — what enters, what leaves

| # | Stage | Entry condition | Exit condition | Stage endpoint | Code guard |
|---|---|---|---|---|---|
| 1 | **Registration** | An ask exists | Project record with a goal, `status: 'registered'`, default budget 480 h (`agency.js:1482`, `1488`) | `POST /api/agency/project` (`server.js:3681`) | the route refuses a project with no name or no goal (`server.js:3686-3688`); **no acting-role check** — `createProject` takes no acting role (`agency.js:1475`) (G-07) |
| 2 | **Triage** | Project registered | A falsifiable checklist, plus goal/budget/deadline as supplied (`server.js:3790-3799`) | `POST …/:id/triage` (`server.js:3785`) | the checklist is validated by `setAcceptanceCriteria` (`agency.js:1593`); **P2 on the checklist edge** is `triaged → planning` (`project-pipeline.js:273-276`), not this edge |
| 3 | **Planning** | Triaged | A sprint opened and tasks created | `POST …/:id/plan` (`server.js:3836`) | P1: no active sprint before planning (`project-pipeline.js:232-240`) |
| 4 | **Delivery** | Planned | Work done; a delivery summary written | `POST …/:id/deliver` (`server.js:3846`) | **no Delivery exit condition** (G-05); P8 and P7 do apply on the `delivering → acceptance` edge (`project-pipeline.js:285-302`) |
| 5 | **Acceptance** | Delivered | Every criterion met, each naming a done task | `POST …/:id/verify` then `…/accept` (`server.js:3876`, `3885`) | P8 + P7 (`project-pipeline.js:285-302`); P4 at `→ done` (`project-pipeline.js:306-325`) |
| 6 | **Done** | Accepted | Project closed, sprint closed with it | `POST …/:id/accept` → `done` (`server.js:3885`) | P4 + P8 + P7 (`project-pipeline.js:306-325`) |

`cancelled` is reachable from every live stage and is terminal, as is `done`
(`project-pipeline.js:37-45`; sop §3.5.2, §3.5.7).

### 1.4 Where the board phase maps onto the pipeline stage

**There is no such map in the code, and the office says so.** The console's own
vocabulary harness is titled *"AC3 — no phase-to-room map; the console's stage order
is the engine's"* (`tools/vocabulary_test.js:555`): the office holds no dictionary
that translates a phase into a stage, and the console's stage order is read from the
engine rather than restated (`tools/vocabulary_test.js:561-563`).

What exists instead:

- The **phase** is carried on the task (`agency.js:88`) and read by the board payload
  (`agency.js:2815-2820`).
- The **stage** is carried on the project (`project-pipeline.js:18`) and read by the
  same payload (`agency.js:2818`).
- The two are joined only by **convention and by timing**: `POST …/:id/deliver` walks
  `planning → delivering → acceptance` in one call (`server.js:3866-3871`), so a
  project reaches Acceptance without any check that its tasks sit in any particular
  phase. The edge reads the tasks **only** to compute the P7 producer set
  (`project-pipeline.js:289-298`); it checks no task's phase, status or sprint.
- The only code that ties a phase to a stage is the **gate**: a task in a gated phase
  cannot be accepted until that phase's gate is signed (`agency.js:2226-2235`).

**Where I looked:** `agency.js` `PHASES`/`GATES`/`state` (88, 111, 2810),
`project-pipeline.js` `canTransition` (256), `server.js` project endpoints (3681-3924),
`tools/vocabulary_test.js` (528-563). No phase→stage table exists in any of them.

### 1.5 The walk, end to end

1. **Ask → Registration.** A project record is created with `status: 'registered'`, an
   empty checklist, a null delivery and a **default 480-hour budget nobody chose**
   (`agency.js:1482-1489`; G-06).
2. **Triage.** The PO writes the checklist. `setAcceptanceCriteria` refuses an empty
   or non-falsifiable checklist (`agency.js:1588-1598`; `project-pipeline.js:138-154`),
   and `normaliseCriterion` forces every criterion to `met: false`, `metBy: []`,
   `evidence: null` — a checklist is a plan, never a self-asserted verdict
   (`project-pipeline.js:165-173`; FR-049).
3. **Planning.** `POST …/:id/plan` transitions `triaged → planning` — the edge is
   refused without a valid checklist (P2) — and opens a sprint
   (`server.js:3838-3841`). Tasks are created with an estimate and an eligible role
   (`agency.js:1854`; sop §5.2).
4. **Delivery.** The Orchestrator sequences; the dispatcher staffs the backlog oldest
   first (`agency.js:1984-2012`); assignment refuses a role whose load plus the
   estimate exceeds capacity, blocking the task and raising an escalation
   (`agency.js:1948-1957`).
5. **The acceptance lane, per task.** The executor submits `in_progress → review`
   (`agency.js:2278-2285`). The acceptor closes it `review → done` or sends it back
   `review → in_progress`; there is no third exit (`agency.js:428-432`, `2257-2276`).
6. **The acceptance stage, per project.** `delivering → acceptance` (T4), then
   verification (act 1) and the decision (act 2) — see §4.
7. **Done.** `acceptance → done` requires P4, P8 and P7 in one verdict
   (`project-pipeline.js:306-325`), and the project closes with its sprint
   (`agency.js:1564-1566`).

---

## 2. The gates

### 2.1 The two gates

| Gate id | Label | Guards entry to | Approver roles | What it certifies | Source |
|---|---|---|---|---|---|
| `design_approval` | Design approval | **Development** | `ui_ux_designer`, `product_owner_product_manager` | The design is fit to build | `agency.js:111-116`; sop §4.3 |
| `security_signoff` | Security sign-off | **Deployment** | `network_and_security`, `security_operations_soc` | The change is safe to release | `agency.js:117-121`; sop §4.3 |

**No other phase holds a gate.** Planning, Analysis, Design, Review and Operations have
none (`agency.js:111-122`; sop §4.4 table). **No project *stage* holds a gate** — both
gates are keyed by *phase* (`agency.js:111`), so the Delivery stage has no exit
condition of its own (`docs/agency-requirements.md` §3.1; G-05).

### 2.2 Who approves

- The caller must be an **agent** holding the `approve` scope (`agency.js:2397-2399`),
  and the HTTP route repeats the check and refuses a body `role` that disagrees with
  the authenticated caller (`server.js:3519-3526`).
- The caller's matrix role must be in that gate's `approverRoles`
  (`agency.js:2434-2436`) — refusal code `role_not_approver`.
- The gate must belong to the task's **current** phase or its **next** phase
  (`agency.js:2415-2429`); anything else is `gate_not_next_phase`.
- An already-approved gate is refused: `gate_already_approved` (`agency.js:2431-2433`).
- The gate is satisfied by **either** eligible role, not both: NetSec and SOC are one
  control with two eligible approvers (sop §4.5, §7.2; role-guidelines R-10 §8, R-11
  §8). The Orchestrator **routes** gates and may not approve one
  (role-guidelines R-01 §8).

### 2.3 What the code does when a gate is pending

Three distinct behaviours, and they are not the same refusal:

1. **Advancing into a gated phase.** The task is set `blocked` with
   `blockedReason: "awaiting <gate label>"`, the advance is refused with
   `gate_pending`, and the HTTP layer answers `409` (`agency.js:2078-2086`;
   `server.js:3503-3507`).
2. **Accepting a task that already sits in a gated phase.** Refused with
   `gate_pending` — the acceptance lane does not open a gate the phase still holds
   (`agency.js:2226-2235`; sop §4.2a). This is the control that stops a task booked
   straight into Development from ever being accepted.
3. **Approving.** A caller outside the gate's approver roles, or without the
   `approve` scope, is refused with `role_not_approver` (`agency.js:2397-2399`,
   `2434-2436`).

The gate is signed for the **current** phase or the **next** phase while the task
sits where it sits: `approveGate` accepts the current phase's gate id and the next
phase's gate id (`agency.js:2415-2429`; sop §4.2a). That is why a Design-phase task
can carry `design_approval` before it ever enters Development.

### 2.4 Gate rules the code does not carry

- **Critical findings block the sign-off** (sop §7.3): no code path consults
  `docs/agency-security-review.md`. Looked at: `agency.js` `approveGate` (2394-2454),
  `GATES` (111-122).
- **Recoverability is DevOps/SRE's to certify** (`AGENTS.md:438-441`):
  `approveGate` checks scope, phase, gate id and approver role and nothing else.
  Looked at: `agency.js:2394-2454`. (G-13.)
- **`security_signoff` has never been granted**, so the Deployment gate is closed
  (sop §4.6; `docs/agency-decisions.md:79-83`). The fixes for F-01, F-02 and F-03
  are recorded as **delivered** and the gate waits on a re-review
  (`docs/agency-decisions.md:101-104`).

---

## 3. RACI per stage

Exactly one role is accountable per stage (sop §3.1; design §2). A = accountable,
R = responsible, C = consulted, I = informed.

| Stage | R | **A** | C | I | Enforced in code? |
|---|---|---|---|---|---|
| Registration | Owner (`client`) | **Owner (`client`)** | Product Owner | Orchestrator | **No** — the route checks only name and goal; `createProject` takes no acting role (`agency.js:1475`; `server.js:3686-3688`) (G-07) |
| Triage | Product Owner | **Product Owner** | Orchestrator, QA | Owner (`client`) | **No** — `canTransition` reads `actingRole` only on the acceptance, done and request-changes edges (`project-pipeline.js:285-332`) (G-20) |
| Planning | Orchestrator | **Product Owner** | Delivery roles | Owner (`client`) | **No** — same edge, same gap (G-20) |
| Delivery | Phase-matched role | **Product Owner** | QA, NetSec, DevOps/SRE | Orchestrator | **No** on `planning → delivering`; **yes** on `delivering → acceptance`, where P8 and P7 apply (G-20, §6.3) |
| Acceptance — verification | Quality Assurance | **Product Owner** | NetSec, DevOps/SRE | Orchestrator, Owner (`client`) | **Partly** — `verifiedBy` is stored, not checked (`agency.js:1708`) (G-03) |
| Acceptance — decision | Product Owner | **Product Owner** | — | Orchestrator | **Yes** — P8 and P7 (`project-pipeline.js:285-302`) |
| Acceptance — ratification | Product Owner | **Owner (`client`)** | — | Orchestrator | **Yes** — only `client` may ratify (`server.js:3901-3903`; FR-056) |
| Done | Orchestrator | **Orchestrator** | Product Owner | Owner (`client`) | **No separate step** — the project is closed inside the accepting transition (`agency.js:1552-1566`); see §6.3 |
| Cross-project delivery timeline | Orchestrator | **Orchestrator** | Product Owners | Owner (`client`) | **No** — `GET /api/agency/timeline` computes an order and marks contention (`server.js:3721-3769`), but no transition consults it (G-02) |

The RACI's supporting roles are not decorative: the **QA verdict** is the input to
the decision (role-guidelines R-10 §4, §5), the **PO** owns scope and the criteria
(R-03 §7), and the **Orchestrator** owns sequencing and co-ordination (R-01 §7).

---

## 4. Acceptance as two acts

### 4.1 The acts and where each one lives

`D7.2` and sop §11.3 name acceptance as **two acts**, and then list three items — the
third is the Client's optional ratification, which is the same transition performed by
a different role (sop §11.8).

| Act | Who | What it is | Where it is enforced | Endpoint |
|---|---|---|---|---|
| **1. Verification** | QA | Marks each criterion `met` / `unmet` **against the recorded evidence**, and records what is missing for every unmet one | `verifyCriterion` (`agency.js:1642-1715`): evidence required and ≤ 2000 chars (1669-1683), `metBy` tasks must belong to this project (1686-1701), a verified criterion is frozen against re-pointing (1661-1667) | `POST …/:id/verify` (`server.js:3876-3883`) |
| **2. Decision** | Product Owner | Accepts (T6) or requests changes (T5) | `canTransition` (`project-pipeline.js:285-325`); request-changes clears the verdict and every criterion (`agency.js:1569-1577`) | `POST …/:id/accept` (`server.js:3885-3897`) |
| **3. Ratification** *(conditional)* | Owner (`client`) | Only where acceptance would change scope, budget or accepted risk | Only `client` may ratify (`server.js:3901-3903`); the project records `acceptedBy` and `ratified` (`agency.js:1555-1556`) | `POST …/:id/ratify` (`server.js:3899-3908`) |

A delivery that meets its checklist unchanged **must** be accepted by the PO and
reported to the Client as a digest item, and **must not** be escalated as an
authority interrupt (sop §11.4; `D7.2`).

### 4.2 The separation rule, and how it is computed

> "The role that performed a delivery **MUST NOT** accept that delivery. The verifying
> role and the accepting role are always different roles." (sop §3.2, invariant P7)

The code computes it from the **evidence chain**, not from a claim:

1. For every criterion with `met === true`, the code collects the `role` of each
   task named in `metBy` (`project-pipeline.js:289-298`, `310-319`).
2. `wouldSelfAccept(acceptingRole, metByRoles)` returns true when the acting role is
   in that set (`project-pipeline.js:181-185`).
3. If it is, the transition is refused with `self_acceptance` and the message
   *"produced the evidence it is trying to accept"*
   (`project-pipeline.js:299-301`, `320-322`).

The rule is enforced on **both** edges that carry acceptance — entering `acceptance`
and closing into `done` (`project-pipeline.js:285-302`, `306-325`).

At task level the same rule has a different name and a different implementation:
`isExecutor(c, t)` compares the caller's agent id with `task.ownerId`
(`agency.js:2189-2191`) and the refusal code is `self_acceptance_forbidden`
(`agency.js:2219-2221`, `2273-2275`).

### 4.3 The authority rule

Only `product_owner_product_manager` or `client` may accept a **project** (sop §3.3,
P8; `project-pipeline.js:58`, `190-192`). Refusal code: `acceptor_not_authorised`
(`project-pipeline.js:287`, `308`, `330`).

At **task** level the acceptor list is **wider**: `client`, `orchestrator_lead` and
`product_owner_product_manager`, plus any `owner` or `console` principal
(`agency.js:151-152`, `2182-2186`). QA is deliberately **not** in it — QA verifies,
it does not decide (role-guidelines R-10 §13). The divergence between the two lists
is recorded in the register as **G-04** and is not settled here.

### 4.4 What is *not* enforced in the acceptance acts

- **The verifier may be the acceptor.** `verifyCriterion` stores `verifiedBy`
  (`agency.js:1708`) but never checks it, and QA is not an acceptor role, so the PO
  may verify and accept the same criterion (G-03). Looked at: `agency.js:1642-1715`,
  `project-pipeline.js:285-325`.
- **Verification is not a precondition of the decision.** `canTransition` checks that
  criteria are met, not that they were verified by a distinct role
  (`project-pipeline.js:306-325`); sop §3.9 / §3.10 state the rule in prose
  ("A Product Owner **MUST NOT** accept a project whose criteria are unverified").
  Looked at: `project-pipeline.js:256-336`.

---

## 5. Requirements and traceability

One row per requirement. **This table is the traceability table**: every requirement
in this document carries its source (an `agency.js`/`project-pipeline.js` function, an
HTTP route, or a decision/invariant id) and the check or evidence that proves it.
**CODE** means the rule is enforced in code, with the file and line; **PROCEDURE**
means the rule is stated in the ratified procedure only, with the clause. Where the
register already carries the rule, its id is given.

| ID | Requirement (one falsifiable sentence) | Source | Enforced | Check or evidence that proves it |
|---|---|---|---|---|
| WFR-01 | A task's phase advances one step at a time along `Planning → Analysis → Design → Development → Review → Deployment → Operations`. | `agency.js:88` (`PHASES`), `agency.js:2078-2088` (`advanceTask`); sop §4.1, §4.2 | CODE | `POST /api/agency/advance` with a task id (`server.js:3499-3513`); the response carries the new `phase`, and the old phase is gone (`agency.js:2088`). |
| WFR-02 | A role may own a task only in a phase the roster says it works. | `agency.js:1187-1189` (`roleEligibleForPhase`), `agency.js:1232-1240` (`agentEligibleForTask`), `agency.js:1859-1862` (`createTask`); sop §4.1 | CODE | `createTask` with a phase-ineligible role → `role_not_eligible` (`agency.js:1861`); `GET /api/agency/workload` (`server.js:3465`) shows each role's eligible phases (`agency.js:1318-1345`). |
| WFR-03 | A task may not enter Development until `design_approval` is approved. | `agency.js:111-116`, `agency.js:2078-2086`; sop §4.2a, §4.3 | CODE | Advance a Design-phase task with the gate unsigned → `409` and `reason: 'gate_pending'` (`server.js:3503-3507`); the task is `blocked` with `blockedReason: 'awaiting Design approval'` (`agency.js:2081-2082`). |
| WFR-04 | A task may not enter Deployment until `security_signoff` is approved. | `agency.js:117-121`, `agency.js:2078-2086` | CODE | Same call on a Review-phase task; refusal names the gate (`agency.js:2085`). |
| WFR-05 | A gate may be approved only by an agent holding the `approve` scope whose matrix role is listed in that gate's `approverRoles`. | `agency.js:2397-2399`, `agency.js:2434-2436`, `server.js:3515-3531`; sop §4.4; FR-041 | CODE | `POST /api/agency/approve` as a role outside the list → `403 role_not_approver` (`server.js:3528-3531`). |
| WFR-06 | A task already sitting in a gated phase cannot be accepted while that phase's gate is unsigned. | `agency.js:2226-2235` (`checkStatusTransition`); sop §4.2a, §4.3; FR-043 | CODE | Accept a Deployment-phase task in `review` with the gate unsigned → `gate_pending` (`agency.js:2230`). |
| WFR-07 | A gate is satisfied by either of its two eligible approver roles, not by both. | sop §4.5, §7.2; role-guidelines R-10 §8, R-11 §8; `GATES[].approverRoles` (`agency.js:115`, `120`) | PROCEDURE | `approveGate` refuses a second signature with `gate_already_approved` (`agency.js:2431-2433`); one approval stores one `_by` role (`agency.js:2438-2442`). |
| WFR-08 | A task cannot reach `done` without a deliverable whose summary names what the work produced. | `agency.js:2032-2045` (`advanceTask`), `agency.js:2236-2246` (`checkStatusTransition`); sop §5.3; FR-045 | CODE | Close a task with no deliverable → `missing_deliverable` (`agency.js:2038-2045`). |
| WFR-09 | A deliverable of kind `code` must carry a `ref`, and a `ref` that is not a commit SHA must resolve to a real file (or to a commit in a registered repository). | `agency.js:2046-2055`, `agency.js:2253-2254`, `deliverable-ref.js:267-287`; sop §5.3; `AGENTS.md:409-421` | CODE | Write a `ref` naming a file that does not exist → `unresolved_deliverable_ref` (`deliverable-ref.js:78`, `97-99`). A **bare** SHA is recorded, not resolved (`deliverable-ref.js:272`); a **qualified** `<repo>:<sha>` is checked against that repository (`deliverable-ref.js:208-225`). |
| WFR-10 | The acceptance lane has one entry (`in_progress → review`) and two exits (`done`, `in_progress`). | `agency.js:428-432` (`STATUS_TRANSITIONS`), `agency.js:2257-2286`; sop §4.3a; FR-017, FR-018 | CODE | Any other transition out of `review` → `invalid_transition` (`agency.js:2257-2264`). |
| WFR-11 | A task status write to `done` from any status other than `review` is refused. | `agency.js:2202-2210` (`completion_requires_advance`); sop §4.3a; FR-019 | CODE | `POST /api/agency/task/:id/status` with `done` on a `ready` task → refusal with that reason (`agency.js:2206-2210`). |
| WFR-12 | Only the client, the Orchestrator or the Product Owner may accept a task; QA may not. | `agency.js:151-152` (`ACCEPTOR_ROLES`, `ACCEPTOR_KINDS`), `agency.js:2182-2186` (`isAcceptor`); sop §11.5 | CODE | Accept as `quality_assurance` → `not_an_acceptor` (`agency.js:2212-2217`). |
| WFR-13 | The executor of a task may not accept that task or decide on it. | `agency.js:2189-2191` (`isExecutor`), `agency.js:2219-2221`, `agency.js:2273-2275`; sop §3.2 | CODE | Accept as the task's `ownerId` → `self_acceptance_forbidden` (`agency.js:2220`). |
| WFR-14 | A task in `review` still holds its owner's capacity. | `agency.js:375` (`OPEN_STATUSES`), `agency.js:1279-1284` (`loadFor`), `agency.js:1318-1345` (`workload`); sop §13.5; FR-016; D3 | CODE | `GET /api/agency/workload` (`server.js:3465`): a task in `review` appears in the role's `loadHours` (`agency.js:1322-1330`). |
| WFR-15 | An assignment is refused when the owner's committed hours plus the estimate exceed their capacity, and the task is blocked with an escalation raised. | `agency.js:1908-1957` (`assignTask`, refusal at 1948-1957); sop §13.1, §13.5; FR-033 | CODE | Assign a task whose estimate exceeds the role's free hours → `insufficient_capacity`, `status: 'blocked'`, one open escalation (`agency.js:1949-1956`). |
| WFR-16 | The office must not exceed a project's `budgetHours`; an overrun is reported as a digest item and never spends the hours. | `D7.1`; sop §5.5, §5.6; `briefing.js:279-320` (`budgetReport`), `briefing.js:250-256` | REPORT ONLY | `budgetReport` computes committed + spent against the budget and raises a `kind: 'budget'` item (`briefing.js:52-67`); the digest prints it (`briefing.js:250-256`). **No transition, assignment or advance consults it** (G-14). |
| WFR-17 | A blocked task's escalation sits at L1 Product Owner, L2 Orchestrator or L3 Client, and ages by itself one level every 24 h of blocked time. | `agency.js:138-142` (`ESCALATION_PATH`), `agency.js:154` (`BLOCK_ESCALATION_MS`), `agency.js:2465-2487` (`deriveEscalationLevels`), `agency.js:2501-2543` (`recordEscalation`); sop §12, §12.1 | CODE | `GET /api/agency/state` → `escalations[]` carries `level`, `owner` and `matrixRole` (`agency.js:2813`, `2826`); `metrics()` reports the count per level (`agency.js:2754-2760`). |
| WFR-18 | A task holds at most one open escalation, and re-blocking keeps the clock from the first open escalation. | `agency.js:2501-2506`, `agency.js:2521-2532`; sop §12.1; FR-063 | CODE | Block, unblock, block again: one row in `escalations[]` and `blockedSince` unchanged (`agency.js:2503-2504`). |
| WFR-19 | A project may not leave `triaged` without a non-empty checklist whose every criterion is a single falsifiable claim. | `project-pipeline.js:100-129`, `138-154`, `273-276`; `agency.js:1593` (triage write); sop §3.5.3 T1, §11.2; FR-048 | CODE | `POST …/:id/triage` with `"make it better"` → `criterion_not_falsifiable` (`project-pipeline.js:148-152`). |
| WFR-20 | A criterion may be marked `met` only with non-empty evidence, and its `metBy` tasks must belong to the same project. | `agency.js:1669-1683`, `agency.js:1686-1701`; sop §11.1; FR-050 | CODE | `POST …/:id/verify` with `met: true` and no evidence → `criterion_unverified` (`agency.js:1670-1675`); name another project's task → refused (`agency.js:1692-1699`). |
| WFR-21 | A project reaches `done` only when every criterion is met, every met criterion names at least one task, and every named task is `done` and belongs to that project. | `project-pipeline.js:200-226` (`checkDoneGates`), `306-325` (edge); sop §3.5.3 T6; FR-051; P4 | CODE | Accept a project with one unmet criterion → `acceptance_not_met` (`project-pipeline.js:224`); name a task from another project → refused (`project-pipeline.js:219-221`). |
| WFR-22 | Only the Product Owner or the client may accept a project. | `project-pipeline.js:58` (`ACCEPTOR_ROLES`), `190-192` (`isAcceptorAuthorised`), `285-288` / `307-309` / `329-331`; sop §3.3; FR-052; P8 | CODE | `POST …/:id/accept` as `orchestrator_lead` → `acceptor_not_authorised` (`project-pipeline.js:287`). |
| WFR-23 | The role that accepts a project must differ from every role that produced a `metBy` task behind a met criterion. | `project-pipeline.js:181-185` (`wouldSelfAccept`), `289-301`, `310-322`; sop §3.2; FR-053; P7 | CODE | Accept as the role that built the cited task → `self_acceptance` (`project-pipeline.js:299-301`). |
| WFR-24 | Only the client may ratify a project. | `server.js:3899-3908` (route), `3901-3903` (client check); sop §11.3; FR-056 | CODE | `POST …/:id/ratify` as any other role → `403 acceptor_not_authorised` (`server.js:3901-3903`). |
| WFR-25 | A request for changes on acceptance returns the project to `planning` and clears the acceptance stamp and every criterion's verdict. | `server.js:3891-3893` (target), `agency.js:1569-1577` (clear); sop §3.5.3 T5; FR-054, FR-057 | CODE | `POST …/:id/accept` with `requestChanges: true` → status `planning`, `acceptedAt: null`, `acceptedBy: null`, `ratified: false`, every `c.met` false and `c.evidence` null (`agency.js:1569-1577`). |
| WFR-26 | Exactly one role is accountable per pipeline stage. | sop §3.1; design §2; `project-pipeline.js:285-332` | PROCEDURE | `canTransition` reads `actingRole` only on the acceptance, done and request-changes edges: stages 1–4 have no actor check (G-20). |
| WFR-27 | A project status may change only through the endpoint that governs its transition. | sop §11A.1; design §5; `agency.js:1524-1582` (`transitionProject`); routes `server.js:3803, 3838, 3867, 3870, 3893, 3904, 3913` | CODE | Every stage endpoint calls `transitionProject`, and `transitionProject` is where `project.status` is assigned (`agency.js:1545`). |
| WFR-28 | The office must not escalate to the Client a decision that has a defensible engineering answer. | sop §2.1, §12.3; `D10.4` | PROCEDURE | `raiseDecision` accepts any question and defaults the severity to `strategic` without testing it (`agency.js:3078`, `3094`) (G-08). |
| WFR-29 | The role that performs a review must not be the role that produced the work under review. | sop §7.1; role-guidelines R-10 §13 | PROCEDURE | QA's conflict-of-interest rule is procedural: the task lane blocks the *executor*, not the reviewer (`agency.js:2219-2221`); nothing compares the reviewer with the producer (G-03). |
| WFR-30 | A project may not be advanced ahead of another project contending for the same role's capacity unless the Orchestrator has sequenced them explicitly. | sop §3.5.6 (SOP-3.13), §11A.3; `D7.4`; invariant P9 | PROCEDURE | `GET /api/agency/timeline` computes an order and marks contention (`server.js:3721-3769`); no transition reads it (`project-pipeline.js:256-336`) (G-02). |
| WFR-31 | A project's status may change only to a status the transition table names; `done` and `cancelled` are terminal. | `project-pipeline.js:37-45` (`PROJECT_TRANSITIONS`), `77-82` (`isLegalTransition`), `261-267` (`canTransition`); design §4; sop §3.5.2, §3.6, §3.7 | CODE | `transitionProject` to a status outside the table → `illegal_project_transition` (`project-pipeline.js:261-267`). |
| WFR-32 | A project created through the registration route is stored `registered`, with an empty checklist, a null delivery and `budgetHours` defaulting to 480; the route refuses a project with no name or no goal. | `agency.js:1475-1511` (`createProject`), `server.js:3681-3696`; design §4; FR-005; G-06 | CODE | `POST /api/agency/project` without `goal` → `400 invalid_request` (`server.js:3686-3688`); the stored record carries `status: 'registered'` (`agency.js:1482`) and `budgetHours: 480` (`agency.js:1488`). |
| WFR-33 | A criterion written into a checklist is stored unmet with no `metBy`, whatever the caller sends. | `project-pipeline.js:165-173` (`normaliseCriterion`), `agency.js:1592`; sop §11.1; `D7.3`; FR-049 | CODE | `POST …/:id/triage` with `met: true` in the body → the stored criterion has `met: false`, `metBy: []`, `evidence: null` (`project-pipeline.js:167-171`). |
| WFR-34 | A verified criterion may not be re-pointed at different evidence, and no criterion may be re-verified after the project is `done`. | `agency.js:1651-1667` (`verifyCriterion`); refusal code `criterion_frozen`; sop §11.1; FR-050 | CODE | `POST …/:id/verify` twice with `met: true` → `criterion_frozen` (`agency.js:1661-1667`); verify after `done` → `criterion_frozen` (`agency.js:1651-1657`). |

---

## 6. Gaps and open questions

### 6.1 Stated in the documents, enforced nowhere

| # | Gap | Where I looked |
|---|---|---|
| 1 | The budget rule (WFR-16) is a report, not a block — and a project starts with a default 480 h nobody chose. | `agency.js:1488`; `briefing.js:52-67`, `279-320`; no consult in `assignTask` (1908-1970) or `advanceTask` (2024-2097). (G-14, G-06) |
| 2 | The cross-project timeline is a read model; P9 blocks nothing. | `server.js:3721-3769`; `project-pipeline.js:256-336`. (G-02) |
| 3 | The verifying role may be the accepting role; `verifiedBy` is stored, never checked. | `agency.js:1708`; `project-pipeline.js:285-325`. (G-03) |
| 4 | The task lane accepts work the project lane does not — two acceptance authorities for one delivery. | `agency.js:151-152` vs `project-pipeline.js:58`. (G-04) |
| 5 | The Delivery stage has no exit condition — a project reaches Acceptance with open sprint work. | `server.js:3866-3871`; `project-pipeline.js:285-302`. (G-05) |
| 6 | Triage checks the checklist only; budget and deadline are not required, and no actor is checked on Registration or Planning. | `project-pipeline.js:273-276`; `agency.js:1475`; `server.js:3803`, `3838`. (G-06, G-07, G-20) |
| 7 | `security_signoff` carries no recoverability check and no open-finding check. | `agency.js:2394-2454`; sop §7.3; `AGENTS.md:438-441`. (G-13) |
| 8 | A browser check for a client-visible change is a prompt, not a gate. | `AGENTS.md` §*Browser verification*; `server.js:1284`; `tools/sop-consistency-check.js:590-591`. (G-11) |
| 9 | The office-root-clean rule and the never-write-to-a-remote rule have no enforcement. | `AGENTS.md:429-431`; the clean-root rule is a tick-prompt line (`server.js:1249`, `1314`); no transition consults either. (G-12, G-21) |

### 6.2 Enforced in code, stated in no document

| # | Rule | Where I looked |
|---|---|---|
| 1 | A verified criterion is **frozen**: it may not be re-pointed at different evidence, and no criterion may be re-verified after the project is `done`. Refusal code `criterion_frozen`. | `agency.js:1651-1667`; grep of `docs/sop-virtual-office.md` for *frozen* returns nothing. |
| 2 | `mergeAcceptanceCriteria` keeps already-verified criteria and their evidence when a partner re-sends the same request; a plain set wipes them. | `agency.js:1614-1629`; not in the SOP. |
| 3 | A criterion's evidence is capped at **2000 characters**. | `agency.js:1677-1683`; sop §11.1 gives no bound. (The register's FR-050 states it.) |
| 4 | `isFalsifiableCriterion` rejects goal words **and** comparative/qualitative words, and requires a checkable subject (an endpoint, file, metric, row, error…). | `project-pipeline.js:100-129`; sop §11.2 states only "one sentence that is true or false". |
| 5 | `criterion_frozen` / `merge` / `verifiedBy` as concepts are absent from the SOP entirely. | grep of `docs/sop-virtual-office.md` for *frozen*, *merge*, *verifiedBy* → no match. |
| 6 | The escalation list is capped at 100 rows; older escalations are dropped. | `agency.js:2542`. |
| 7 | `BLOCK_ESCALATION_MS` is tunable through `AGENCY_ESCALATION_MS` (default 24 h). | `agency.js:154`. |
| 8 | Escalation levels are **derived in memory on read** and are not written by a read. | `agency.js:2465-2487`, `2628`, `2813`; the comment names the rule (*a read must never write*). |

### 6.3 Where a document and the code disagree

| # | The disagreement | Which one the code follows |
|---|---|---|
| 1 | sop §3.5.3 T4 names the **Orchestrator** as the initiator of `delivering → acceptance`; the code requires the acting role to be the PO or the client on that edge (P8), so the Orchestrator is refused. | **The code.** `project-pipeline.js:285-288`; the Orchestrator's `POST …/:id/deliver` returns `acceptor_not_authorised` (`server.js:3870-3871`). This is the sharpest divergence found: the office's own coordinator cannot move a project into Acceptance. |
| 2 | sop §3.3 and design §2 make the **Orchestrator accountable for the Done stage**; the code has no Done-stage transition at all — the project is closed inside the accepting transition (`agency.js:1552-1566`). | **The code.** No Orchestrator step exists on the `→ done` edge. |
| 3 | sop §3.9 / §3.10 say a project **must not** leave Acceptance for Done until verification was performed by a role other than the producer; the code checks that the *acceptor* differs from the producer, never that a verifier exists. | **The code.** `project-pipeline.js:306-325` checks P4, P8 and P7; `verifiedBy` is unused in the decision. |
| 4 | sop §3.5.2 (diagram) and sop §3.5.3 T5, and design §2, send a request for changes back to **`delivering`**; the code sends it to **`planning`**. | **The code.** `project-pipeline.js:42` allows `acceptance → planning` and `agency.js:1569-1577` clears the verdict on that edge. The task goes back to planning, not to delivery. |
| 5 | sop §4.6 still names F-01, F-06 and F-07 as the open findings holding `security_signoff` closed; the decision log records F-01, F-02 and F-03 as **delivered** and the gate as waiting on a re-review. | **The decision log** (`docs/agency-decisions.md:101-104`), which outranks the SOP (D8.3). The gate is closed either way; what changed is which findings are open. |
| 6 | The register's `agency.js` line numbers predate the current file. | The **file**. FR-016 cites `agency.js:348` for `OPEN_STATUSES`, now `agency.js:375`; FR-020 cites `agency.js:148-149` for the acceptor roles, now `agency.js:151-152`; FR-038 cites `agency.js:108-119` for the gates, now `agency.js:111-122`. The register's ids and its prose still hold; only the line numbers moved. |

### 6.4 Open questions this map could not settle

1. **Is the `delivering → acceptance` actor check a deliberate tightening or a bug?**
   The code refuses the Orchestrator there (item 1 above). Nothing in `D7`, the SOP or
   the design doc says the PO alone may move a project into Acceptance. Looked at:
   `docs/agency-decisions.md` §D7, sop §3.5.3 (292-300),
   `docs/design-project-pipeline.md` §2 (29-36).
2. **Which acceptance list governs a task?** The task lane accepts for the
   Orchestrator and for owner/console principals; the project lane does not (G-04).
   The two are not reconciled by any decision. Looked at: `agency.js:151-152`,
   `project-pipeline.js:58`, `D7.2`.
3. **Is P9 advisory?** It is either binding or amended — the code does not decide it
   (G-02, and the register's Q1). Looked at: sop §3.5.6 (349-352), `D7.4`.
4. **Is the budget a hard ceiling or a report?** The standing rule says "strict to the
   budget" (`D7.1`), the code only reports (G-14). Looked at: `D7.1`, sop §5.5-§5.6
   (535-546), `briefing.js:279-320`.
5. **Is the verification role to be separated from the accepting role in code?**
   The sources state the split three times (D7.2, sop §11.3, role-guidelines R-10
   §13) and the code does not enforce it (G-03). Looked at: `agency.js:1642-1715`,
   `project-pipeline.js:285-325`.

---

## 7. Corrections applied, and the verification log

### 7.1 Corrections applied in this finalisation pass

| # | The draft's claim | The truth | Source |
|---|---|---|---|
| 1 | Stage endpoints at `server.js:3717-3839` | The stage routes are `server.js:3785-3924`; `POST /api/agency/project` is `server.js:3681` | `server.js:3681-3924` |
| 2 | The timeline is at `server.js:3682-3699` | It is `server.js:3721-3769` | `server.js:3721-3769` |
| 3 | The console's stage order is read from the engine at `tools/vocabulary_test.js:540` | That line is a fallback-dictionary check; the stage-order check is at `:561-563` | `tools/vocabulary_test.js:540`, `:561-563` |
| 4 | The Delivery stage edge has "none on the edge itself" | P8 and P7 apply on `delivering → acceptance`; what is missing is the *Delivery exit condition* (G-05) | `project-pipeline.js:285-302` |
| 5 | The Triage stage's guard is "checklist only (P2, `project-pipeline.js:273-276`)" | `:273-276` is the `triaged → planning` edge; the triage edge's checklist guard is `setAcceptanceCriteria`'s own validation | `agency.js:1593`; `project-pipeline.js:273-276` |
| 6 | "The edge does not read the tasks at all" | It reads the tasks only to compute the P7 producer set; it checks no task's phase, status or sprint | `project-pipeline.js:289-298` |
| 7 | Registration has "none" as a code guard | The route refuses a project with no name or no goal; the actor is still unchecked | `server.js:3686-3688` |
| 8 | `assignTask` is at `agency.js:1948` | The function starts at `agency.js:1908`; `:1948-1957` is the capacity refusal inside it | `agency.js:1908-1957` |
| 9 | A gate may only be approved for the **next** phase | `approveGate` accepts the gate of the task's **current** or **next** phase | `agency.js:2415-2429` |
| 10 | The RACI's Registration and Ratification accountable role is "Client" | Design §2 says **Owner**; the engine's matrix role for the Owner is `client`. The document now writes *Owner (`client`)* | design §2; `project-pipeline.js:58` |
| 11 | The draft cited `AGENTS.md` §*Procedure* with the SOP in draft | The section is *Procedure (in force)* and the SOP and guidelines are **ratified** (D8, 2026-10-26; re-affirmed 2026-10-30) | `AGENTS.md:380-391`; `docs/agency-decisions.md:567-594` |
| 12 | §6.3 listed four document/code disagreements | Two more exist: request-changes returns to `planning`, not `delivering` (sop T5, design §2); and sop §4.6's open-finding list is behind the decision log | `project-pipeline.js:42`; `agency.js:1569-1577`; `docs/agency-decisions.md:101-104` |
| 13 | The trace table had no requirement for the stage machine's legal edges, the checklist's plan-not-verdict rule, the frozen verdict, or the registration record | Added as WFR-31 to WFR-34, each with a code source | `project-pipeline.js:37-45`; `project-pipeline.js:165-173`; `agency.js:1651-1667`; `agency.js:1475-1511` |

### 7.2 Verification log

**Method.** Read-only. No state was written and no command was run: the map was
built from the sources listed in §0.1 with grep and bounded reads.

**Cross-checks performed.**

- Every `agency.js`, `project-pipeline.js` and `server.js` line cited above was read
  in place; no line number was taken from memory or from another document.
- Every `sop` clause cited was read in the same pass, and the SOP's status markers
  were read to confirm which clauses are `[shipped]`.
- The register's `FR`/`G` ids were confirmed to exist by grep before being cited
  (`docs/agency-requirements.md`).
- The six conflicts in §6.3 were each read in both the document and the code before
  being recorded.

**Not verified.** No route was called and no test was run, because this task is
read-only. The "check or evidence" column in §5 states the call a reader should
make; it is a claim about what the code does at the cited line, not a transcript of
a call made here. The register's own verification log (`docs/agency-requirements.md`
§9) is the record of calls that were actually made.

**Date:** 2026-12-05.
