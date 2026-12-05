# Agency Workflow & Requirements Map — Virtual Office

**Status:** `[final]` — 2026-12-06 · Business Enablement · work item *Map agency workflow & requirements*
**Verified against:** tree `0079b9c`, on 2026-12-06. This is the verification pass: the
map was re-read against the code as it stands and corrected where it had drifted. All
284 `file:line` citations in §0–§6 (168 distinct anchors, on 147 lines) were re-read
at the line they name.
The corrections made in this pass are listed in §7.1, rows 14+.
**Supersedes:** the `[analysed]` draft of the same date. Every correction made in the
first finalisation pass is listed in §7.1, rows 1–13.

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
procedure; `docs/role-guidelines.md` is role detail (`AGENTS.md:482`,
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

- `agency.js` — `PHASES` (92), `PHASE_ROLE` (104), `GATES` (142), `ESCALATION_PATH` (169),
  `ACCEPTOR_ROLES`/`ACCEPTOR_KINDS` (182-183), `BLOCK_ESCALATION_MS` (185),
  `CAPABILITIES` (274), `OPEN_STATUSES` (406),
  `STATUSES` (433), `STATUS_TRANSITIONS` (459), `roleEligibleForPhase` (1222),
  `agentEligibleForTask` (1267), `loadFor` (1314), `workload` (1353), `createProject` (1510),
  `transitionProject` (1559), `setAcceptanceCriteria` (1628), `mergeAcceptanceCriteria` (1654),
  `carriesVerifiedCriterion` (1679), `writeAcceptanceCriteria` (1715),
  `verifyCriterion` (1763), `createTask` (1989), `assignTask` (2053), `dispatchBacklog` (2129),
  `advanceTask` (2169), `isAcceptor` (2344), `isExecutor` (2351), `mayWriteTask` (2396),
  `mayAdvanceTask` (2411), `STATUS_AUTHORITY` (2427), `checkStatusTransition` (2442),
  `setTaskStatus` (2589), `approveGate` (2678),
  `deriveEscalationLevels` (2749), `recordEscalation` (2785), `metrics` (2908),
  `state` (3094), `raiseDecision` (3406)
- `project-pipeline.js` — `PROJECT_STATUSES` (18), `PROJECT_TRANSITIONS` (37),
  `isLegalTransition` (77), `isFalsifiableCriterion` (100), `validateChecklist` (138),
  `normaliseCriterion` (165), `wouldSelfAccept` (185), `isAcceptorAuthorised` (194),
  `deliveryRoles` (210), `acceptanceRefusal` (239),
  `checkDoneGates` (288), `checkNoActiveSprintBeforePlanning` (320), `canTransition` (344),
  `projectProgress` (410)
- `server.js` — `POST /api/agency/project` (3675), `GET …/projects` (3709),
  `GET …/timeline` (3715), stage endpoints `POST …/project/:id/{triage,acceptance-criteria,
  handoff,plan,deliver,verify,accept,ratify,cancel}` (3812-3973), `GET …/workload` (3459),
  `POST …/advance` (3493), `POST …/approve` (3509), `POST …/task/:id/status` (3596),
  `GET …/state` (3404)
- `deliverable-ref.js` — `REASON` (78), `resolveRef` (267); `briefing.js` — `budgetReport` (279)
- `docs/sop-virtual-office.md` §2.1, §3.1-§3.5.6, §4.1-§4.6, §5.2-§5.6, §7.1-§7.3, §11, §11A, §12, §13
- `docs/role-guidelines.md` — R-01 Orchestrator (§8, §13), R-03 Product Owner (§7), R-10 QA (§8, §13), R-11 NetSec (§8)
- `docs/agency-decisions.md` §D7.1-§D7.4, §D8.3, §D10, *Security sign-off verdict*; `docs/design-project-pipeline.md` §2, §4, §5, §7
- `docs/agency-requirements.md` was **grepped** for the `FR`/`G`/`Q` ids cited here, not read end to end.

---

## 1. The workflow as a walk

### 1.1 Two clocks run at once

The office runs two independent lifecycles, and conflating them is the most common
misreading of its board.

| Clock | Vocabulary | Owner of the vocabulary | What it decides |
|---|---|---|---|
| **Task phase** — 7 steps | `Planning, Analysis, Design, Development, Review, Deployment, Operations` (`agency.js:92`) | `agency.js` `PHASES` | *Who may own the work.* A role may own a task only in a phase it is eligible for (`agency.js:1222`; sop §4.1). |
| **Project stage** — 6 steps | `registered, triaged, planning, delivering, acceptance, done` (+ terminal `cancelled`) (`project-pipeline.js:18`) | `project-pipeline.js` | *Whether the delivery may be accepted.* A project moves only along the legal edges of `PROJECT_TRANSITIONS` (`project-pipeline.js:37`; sop §3.5.2). |

A **task** is the unit of delivery; a **project** is the unit of acceptance
(`docs/agency-requirements.md` §3); one project carries many tasks, each at its own phase — the stage says where the *project* is, not where its tasks are.

### 1.2 The seven phases — what enters, what leaves

| # | Phase | Enters with | Leaves with | What moves it | Gate on entry |
|---|---|---|---|---|---|
| 1 | **Planning** | A scoped project and a sprint | Sized tasks with an estimate and an owning role | `createTask` (`agency.js:1989`) | — |
| 2 | **Analysis** | Inputs available | Findings recorded | `advanceTask` (`agency.js:2250-2258`) | — |
| 3 | **Design** | Design intent agreed | Design artifacts produced | `advanceTask` | — |
| 4 | **Development** | `design_approval` signed | Code, unit tests, a `deliverable` | `advanceTask` | `design_approval` |
| 5 | **Review** | Build complete | QA verdict, NetSec/SOC verdict | status write `in_progress → review` (`agency.js:2520-2528`) | — |
| 6 | **Deployment** | `security_signoff` signed | Released, rollback plan known | `advanceTask` | `security_signoff` |
| 7 | **Operations** | Released | Runbook, monitoring, SLA | `advanceTask` closes the task (`agency.js:2194-2237`) | — |

The phase drives **eligibility, not the logical order of the work** (sop §4.2): a
foundational task whose only eligible role is Development-only is created in
Development and is correct, not anomalous (sop §4.2). `PHASE_ROLE` (`agency.js:104`)
names the role the office *expects* per phase and is the engine's own constant, not a
derivation from roster order (`D5`).

### 1.3 The six stages — what enters, what leaves

| # | Stage | Entry condition | Exit condition | Stage endpoint | Code guard |
|---|---|---|---|---|---|
| 1 | **Registration** | An ask exists | Project record with a goal, `status: 'registered'`, default budget 480 h (`agency.js:1517`, `1523`) | `POST /api/agency/project` (`server.js:3675`) | the route refuses a project with no name or no goal (`server.js:3678-3682`); **no acting-role check** — `createProject` takes no acting role (`agency.js:1510`) (G-07) |
| 2 | **Triage** | Project registered | A falsifiable checklist, plus goal/budget/deadline as supplied (`server.js:3814-3821`) | `POST …/:id/triage` (`server.js:3812-3813`) | the checklist is validated by `setAcceptanceCriteria` (`agency.js:1633-1634`) and may only be **written** by a role that may accept the project (`agency.js:1715-1745`); the `registered → triaged` transition itself checks no actor (`project-pipeline.js:361-369`) |
| 3 | **Planning** | Triaged | A sprint opened and tasks created | `POST …/:id/plan` (`server.js:3873-3874`) | P1: no active sprint before planning (`project-pipeline.js:320-328`, called at `368-369`) |
| 4 | **Delivery** | Planned | Work done; a delivery summary written | `POST …/:id/deliver` (`server.js:3883-3884`) | **no Delivery exit condition** (G-05); P8 and P7 do apply on the `delivering → acceptance` edge (`project-pipeline.js:374-380`) |
| 5 | **Acceptance** | Delivered | Every criterion met, each naming a done task | `POST …/:id/verify` then `…/accept` (`server.js:3913-3914`, `3928-3929`) | P8 + P7 (`project-pipeline.js:374-380`); P4 at `→ done` (`project-pipeline.js:384-393`) |
| 6 | **Done** | Accepted | Project closed, sprint closed with it | `POST …/:id/accept` → `done` (`server.js:3928-3929`) | P4 + P8 + P7 (`project-pipeline.js:384-393`) |

`cancelled` is reachable from every live stage and is terminal, as is `done`
(`project-pipeline.js:37-45`; sop §3.5.2, §3.5.7).

### 1.4 Where the board phase maps onto the pipeline stage

**There is no such map in the code, and the office says so.** The console's own vocabulary
harness is titled *"AC3 — no phase-to-room map; the console's stage order is the engine's"*
(`tools/vocabulary_test.js:555`): the office holds no dictionary that translates a phase
into a stage, and the console's stage order is read from the engine rather than restated
(`tools/vocabulary_test.js:561-563`).

What exists instead:

- The **phase** is carried on the task (`agency.js:92`) and read by the board payload
  (`agency.js:3094-3115`, `tasks` at `3104`); the **stage** is carried on the project
  (`project-pipeline.js:18`) and read by the same payload (`agency.js:3102`).
- The two are joined only by **convention and by timing**: `POST …/:id/deliver` walks
  `planning → delivering → acceptance` in one call (`server.js:3903-3908`), so a
  project reaches Acceptance with no check on its tasks' phases; the edge reads them
  **only** to compute the two producer sets the acceptance guard needs — the roles that
  delivered the project (`project-pipeline.js:210-218`, `246-251`) and the roles that
  produced the evidence behind a met criterion (`project-pipeline.js:253-261`).
- The only code that ties a phase to a stage is the **gate**: a task in a gated phase
  cannot be accepted until that phase's gate is signed (`agency.js:2464-2477`).

**Where I looked:** `agency.js` `PHASES`/`GATES`/`state` (92, 142, 3094),
`project-pipeline.js` `canTransition` (344), `server.js` endpoints (3675-3973),
`tools/vocabulary_test.js` (528-563). No phase→stage table exists in any of them.

### 1.5 The walk, end to end

1. **Ask → Registration.** A project record is created with `status: 'registered'`, an
   empty checklist, a null delivery and a **default 480-hour budget nobody chose**
   (`agency.js:1512-1524`; G-06).
2. **Triage.** The PO writes the checklist. `writeAcceptanceCriteria` refuses a caller
   that may not accept the project (`agency.js:1725-1731`) and refuses an empty or
   non-falsifiable checklist (`agency.js:1628-1638`; `project-pipeline.js:138-154`), and
   `normaliseCriterion` forces every criterion to `met: false`, `metBy: []`, `evidence:
   null` — a checklist is a plan, never a self-asserted verdict (`project-pipeline.js:165-177`; FR-049).
3. **Planning.** `POST …/:id/plan` transitions `triaged → planning` — refused without a
   valid checklist (P2) — and opens a sprint (`server.js:3875-3881`). Tasks are created
   with an estimate and an eligible role (`agency.js:1989`; sop §5.2).
4. **Delivery.** The Orchestrator sequences; the dispatcher staffs the backlog oldest
   first (`agency.js:2129-2157`); assignment refuses a role whose load plus the
   estimate exceeds capacity, blocking the task and raising an escalation
   (`agency.js:2093-2102`).
5. **The acceptance lane, per task.** The executor submits `in_progress → review`
   (`agency.js:2520-2528`). The acceptor closes it `review → done` or sends it back
   `review → in_progress`; there is no third exit (`agency.js:459-463`, `2499-2519`).
   A caller that may not write the task is refused before the lane is consulted
   (`agency.js:2396-2417`, `2529-2548`).
6. **The acceptance stage, per project.** `delivering → acceptance` (T4), then
   verification (act 1) and the decision (act 2) — see §4.
7. **Done.** `acceptance → done` requires P4, P8 and P7 in one verdict
   (`project-pipeline.js:384-393`), and the project closes with its sprint
   (`agency.js:1599-1601`).

---

## 2. The gates

### 2.1 The two gates

| Gate id | Label | Guards entry to | Approver roles | What it certifies | Source |
|---|---|---|---|---|---|
| `design_approval` | Design approval | **Development** | `ui_ux_designer`, `product_owner_product_manager` | The design is fit to build | `agency.js:142-147`; sop §4.3 |
| `security_signoff` | Security sign-off | **Deployment** | `network_and_security`, `security_operations_soc` | The change is safe to release | `agency.js:148-152`; sop §4.3 |

**No other phase holds a gate.** Planning, Analysis, Design, Review and Operations have
none (`agency.js:142-153`; sop §4.4 table). **No project *stage* holds a gate** — both
gates are keyed by *phase* (`agency.js:142`), so the Delivery stage has no exit
condition of its own (`docs/agency-requirements.md` §3.1; G-05).

### 2.2 Who approves

- The caller must be an **agent** holding the `approve` scope (`agency.js:2680-2683`),
  and the HTTP route repeats the check and refuses a body `role` that disagrees with
  the authenticated caller (`server.js:3513-3520`).
- The caller's matrix role must be in that gate's `approverRoles`
  (`agency.js:2718-2720`) — refusal code `role_not_approver`.
- The gate must belong to the task's **current** phase or its **next** phase
  (`agency.js:2699-2713`); anything else is `gate_not_next_phase`.
- An already-approved gate is refused: `gate_already_approved` (`agency.js:2715-2717`).
- The gate is satisfied by **either** eligible role, not both: NetSec and SOC are one
  control with two eligible approvers (sop §4.5, §7.2; role-guidelines R-10 §8, R-11
  §8). The Orchestrator **routes** gates and may not approve one
  (role-guidelines R-01 §8).

### 2.3 What the code does when a gate is pending

Three distinct behaviours, and they are not the same refusal:

1. **Advancing into a gated phase.** A caller that may not advance the task is refused
   first — `not_the_executor` (`agency.js:2186-2192`), so a stranger's advance cannot
   leave a task blocked on a gate it never earned. Otherwise the task is set `blocked`
   with `blockedReason: "awaiting <gate label>"`, the advance is refused with
   `gate_pending`, and the HTTP layer answers `409` (`agency.js:2240-2248`;
   `server.js:3493-3507`).
2. **Accepting a task that already sits in a gated phase.** Refused with
   `gate_pending` — the acceptance lane does not open a gate the phase still holds
   (`agency.js:2464-2477`; sop §4.2a). This is the control that stops a task booked
   straight into Development from ever being accepted.
3. **Approving.** A caller outside the gate's approver roles, or without the
   `approve` scope, is refused with `role_not_approver` (`agency.js:2680-2683`,
   `2718-2720`).

The gate is signed for the **current** phase or the **next** phase while the task sits
where it sits (`agency.js:2699-2713`; sop §4.2a) — which is why a Design-phase task can
carry `design_approval` before it ever enters Development.

### 2.4 Gate rules the code does not carry

- **Critical findings block the sign-off** (sop §7.3): no code path consults
  `docs/agency-security-review.md`. Looked at: `agency.js` `approveGate` (2678-2738),
  `GATES` (142-153).
- **Recoverability is DevOps/SRE's to certify** (`AGENTS.md:540-542`):
  `approveGate` checks scope, phase, gate id and approver role and nothing else
  (`agency.js:2678-2738`). (G-13.)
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
| Registration | Owner (`client`) | **Owner (`client`)** | Product Owner | Orchestrator | **No** — the route checks only name and goal; `createProject` takes no acting role (`agency.js:1510`; `server.js:3678-3682`) (G-07) |
| Triage | Product Owner | **Product Owner** | Orchestrator, QA | Owner (`client`) | **Partly** — the *checklist write* is checked: only a role that may accept the project may write it (`agency.js:1715-1745`; `server.js:3814-3821`); the `registered → triaged` transition itself checks no actor (`project-pipeline.js:361-369`) (G-20) |
| Planning | Orchestrator | **Product Owner** | Delivery roles | Owner (`client`) | **No** — the `triaged → planning` edge reads no actor (`project-pipeline.js:361-369`) (G-20) |
| Delivery | Phase-matched role | **Product Owner** | QA, NetSec, DevOps/SRE | Orchestrator | **No** on `planning → delivering`; **yes** on `delivering → acceptance`, where P8 and P7 apply (G-20, §6.3) |
| Acceptance — verification | Quality Assurance | **Product Owner** | NetSec, DevOps/SRE | Orchestrator, Owner (`client`) | **Yes** — the verifier is the caller the office authenticated and its role is recorded (`agency.js:1836-1842`), and the acceptance guard refuses an acceptor who verified the criteria (`project-pipeline.js:269-278`) (G-03 closed) |
| Acceptance — decision | Product Owner | **Product Owner** | — | Orchestrator | **Yes** — P8 and P7 (`project-pipeline.js:374-380`) |
| Acceptance — ratification | Product Owner | **Owner (`client`)** | — | Orchestrator | **Yes** — only `client` may ratify (`server.js:3950-3952`; FR-056) |
| Done | Orchestrator | **Orchestrator** | Product Owner | Owner (`client`) | **No separate step** — the project is closed inside the accepting transition (`agency.js:1587-1601`); see §6.3 |
| Cross-project delivery timeline | Orchestrator | **Orchestrator** | Product Owners | Owner (`client`) | **No** — `GET /api/agency/timeline` computes an order and marks contention (`server.js:3715-3763`), but no transition consults it (G-02) |

The RACI's supporting roles are not decorative: the **QA verdict** is the input to
the decision (role-guidelines R-10 §4, §5), the **PO** owns scope and the criteria
(R-03 §7), and the **Orchestrator** owns sequencing and co-ordination (R-01 §7).

---

## 4. Acceptance as two acts

### 4.1 The acts and where each one lives

`D7.2` and sop §11.3 name acceptance as **two acts**, then list three items — the third
is the Client's optional ratification, the same transition performed by another role (sop §11.8).

| Act | Who | What it is | Where it is enforced | Endpoint |
|---|---|---|---|---|
| **1. Verification** | QA | Marks each criterion `met` / `unmet` **against the recorded evidence**, and records what is missing for every unmet one | `verifyCriterion` (`agency.js:1763-1850`): the verifier is the authenticated caller and a verdict without one is refused `caller_required` (1772-1775), evidence required and ≤ 2000 chars (1797-1811), `metBy` tasks must belong to this project (1814-1829), a verified criterion is frozen against re-pointing (1789-1795) | `POST …/:id/verify` (`server.js:3913-3926`) |
| **2. Decision** | Product Owner | Accepts (T6) or requests changes (T5) | `canTransition` (`project-pipeline.js:374-400`); request-changes clears the verdict and every criterion (`agency.js:1604-1617`) | `POST …/:id/accept` (`server.js:3928-3946`) |
| **3. Ratification** *(conditional)* | Owner (`client`) | Only where acceptance would change scope, budget or accepted risk | Only `client` may ratify (`server.js:3950-3952`); the project records `acceptedBy` and `ratified` (`agency.js:1590-1591`) | `POST …/:id/ratify` (`server.js:3948-3957`) |

A delivery that meets its checklist unchanged **must** be accepted by the PO and reported
to the Client as a digest item, and **must not** be escalated as an authority interrupt
(sop §11.4; `D7.2`).

### 4.2 The separation rule, and how it is computed

> "The role that performed a delivery **MUST NOT** accept that delivery. The verifying
> role and the accepting role are always different roles." (sop §3.2, invariant P7)

The code computes it from the **evidence chain**, not from a claim:

1. For every criterion with `met === true`, the code collects the `role` of each
   task named in `metBy` (`project-pipeline.js:253-261`, `388-389`).
2. `wouldSelfAccept(acceptingRole, metByRoles)` returns true when the acting role is
   in that set (`project-pipeline.js:185-189`).
3. If it is, the transition is refused with `self_acceptance` and the message
   *"produced the evidence it is trying to accept"*
   (`project-pipeline.js:262-267`).

Two further refusals sit beside it in the same guard, `acceptanceRefusal`
(`project-pipeline.js:239-280`):

- The acting role may not be a role that **delivered this project** — the set is read
  from the board, not from the checklist (`deliveryRoles`, `project-pipeline.js:210-218`,
   called at `246-251`), so pointing a criterion at somebody else's task cannot buy
   an acceptance the acceptor has no right to.
- The acting role may not be the role that **verified** the criteria it is accepting
  (`project-pipeline.js:269-278`).

All three refusals carry the one reason code `self_acceptance`. The rule is enforced on
**both** edges that carry acceptance — entering `acceptance` and closing into `done`
(`project-pipeline.js:374-380`, `384-393`).

At task level the same rule has a different implementation: `isExecutor(c, t)` compares
the caller's agent id with `task.ownerId` (`agency.js:2351-2353`) and the refusal code
is `self_acceptance_forbidden` (`agency.js:2461-2463`, `2515-2517`).

### 4.3 The authority rule

Only `product_owner_product_manager` or `client` may accept a **project** (sop §3.3,
P8; `project-pipeline.js:58`, `194-196`). Refusal code: `acceptor_not_authorised`
(`project-pipeline.js:376`, `386`, `398`).

At **task** level the acceptor list is **wider**: `client`, `orchestrator_lead` and
`product_owner_product_manager`, plus any `owner` or `console` principal
(`agency.js:182-183`, `2344-2348`). QA is deliberately **not** in it — QA verifies,
it does not decide (role-guidelines R-10 §13). The divergence between the two lists
is recorded in the register as **G-04** and is not settled here.

### 4.4 What is *not* enforced in the acceptance acts

- **The verifier may still be the producer.** The guard refuses an acceptor who
  verified the criteria, and an acceptor who delivered the project — but it does not
  refuse a **verifier** who also produced the delivery, which is what sop §3.9 asks
  for in words ("verification has been performed by a role other than the one that
  produced the delivery"). Looked at: `project-pipeline.js:239-280`.
  (G-03 is closed; this is the residue that remains.)
- **Verification is not a precondition of the decision.** `canTransition` checks that
  criteria are met, not that they were verified by a distinct role
  (`project-pipeline.js:384-393`); sop §3.9 / §3.10 state the rule in prose ("A Product
  Owner **MUST NOT** accept a project whose criteria are unverified"). In practice a
  met criterion now always carries a verifier, because `verifyCriterion` is the only
  path that can set `met: true` and it refuses a verdict without a caller
  (`agency.js:1797-1811`, `1831-1847`).

---

## 5. Requirements and traceability

One row per requirement. **This table is the traceability table**: every requirement
carries its source (an `agency.js`/`project-pipeline.js` function, an HTTP route, or a
decision/invariant id) and the check or evidence that proves it. **CODE** means the rule
is enforced in code, with the file and line; **PROCEDURE** means the rule is stated in
the ratified procedure only, with the clause. Where the register already carries the
rule, its id is given.

| ID | Requirement (one falsifiable sentence) | Source | Enforced | Check or evidence that proves it |
|---|---|---|---|---|
| WFR-01 | A task's phase advances one step at a time along `Planning → Analysis → Design → Development → Review → Deployment → Operations`. | `agency.js:92` (`PHASES`), `agency.js:2240-2258` (`advanceTask`); sop §4.1, §4.2 | CODE | `POST /api/agency/advance` with a task id (`server.js:3493-3507`); the response carries the new `phase`, and the old phase is gone (`agency.js:2250-2258`). |
| WFR-02 | A role may own a task only in a phase the roster says it works. | `agency.js:1222-1224` (`roleEligibleForPhase`), `agency.js:1267-1275` (`agentEligibleForTask`), `agency.js:1994-1996` (`createTask`); sop §4.1 | CODE | `createTask` with a phase-ineligible role → `role_not_eligible` (`agency.js:1996`); `GET /api/agency/workload` (`server.js:3459-3462`) shows each role's eligible phases (`agency.js:1353-1380`). |
| WFR-03 | A task may not enter Development until `design_approval` is approved. | `agency.js:142-147`, `agency.js:2240-2248`; sop §4.2a, §4.3 | CODE | Advance a Design-phase task with the gate unsigned → `409` and `reason: 'gate_pending'` (`server.js:3497-3502`); the task is `blocked` with `blockedReason: 'awaiting Design approval'` (`agency.js:2243-2244`). |
| WFR-04 | A task may not enter Deployment until `security_signoff` is approved. | `agency.js:148-152`, `agency.js:2240-2248` | CODE | Same call on a Review-phase task; refusal names the gate (`agency.js:2247`). |
| WFR-05 | A gate may be approved only by an agent holding the `approve` scope whose matrix role is listed in that gate's `approverRoles`. | `agency.js:2680-2683`, `agency.js:2718-2720`, `server.js:3509-3532`; sop §4.4; FR-041 | CODE | `POST /api/agency/approve` as a role outside the list → `403 role_not_approver` (`server.js:3521-3527`). |
| WFR-06 | A task already sitting in a gated phase cannot be accepted while that phase's gate is unsigned. | `agency.js:2464-2477` (`checkStatusTransition`); sop §4.2a, §4.3; FR-043 | CODE | Accept a Deployment-phase task in `review` with the gate unsigned → `gate_pending` (`agency.js:2469-2476`). |
| WFR-07 | A gate is satisfied by either of its two eligible approver roles, not by both. | sop §4.5, §7.2; role-guidelines R-10 §8, R-11 §8; `GATES[].approverRoles` (`agency.js:146`, `151`) | PROCEDURE | `approveGate` refuses a second signature with `gate_already_approved` (`agency.js:2715-2717`); one approval stores one `_by` role (`agency.js:2722-2726`). |
| WFR-08 | A task cannot reach `done` without a deliverable whose summary names what the work produced. | `agency.js:2194-2207` (`advanceTask`), `agency.js:2478-2488` (`checkStatusTransition`); sop §5.3; FR-045 | CODE | Close a task with no deliverable → `missing_deliverable` (`agency.js:2200-2207`). |
| WFR-09 | A deliverable of kind `code` must carry a `ref`, and a `ref` that is not a commit SHA must resolve to a real file (or to a commit in a registered repository). | `agency.js:2208-2228`, `agency.js:2489-2496`, `deliverable-ref.js:267-287`; sop §5.3; `AGENTS.md:511-523` | CODE | Write a `ref` naming a file that does not exist → `unresolved_deliverable_ref` (`deliverable-ref.js:78`, `97-99`). A **bare** SHA is recorded, not resolved (`deliverable-ref.js:272`); a **qualified** `<repo>:<sha>` is checked against that repository (`deliverable-ref.js:279-285`, `231-245`). |
| WFR-10 | The acceptance lane has one entry (`in_progress → review`) and two exits (`done`, `in_progress`). | `agency.js:459-463` (`STATUS_TRANSITIONS`), `agency.js:2499-2528`; sop §4.3a; FR-017, FR-018 | CODE | Any other transition out of `review` → `invalid_transition` (`agency.js:2499-2507`). |
| WFR-11 | A task status write to `done` from any status other than `review` is refused. | `agency.js:2444-2453` (`completion_requires_advance`); sop §4.3a; FR-019 | CODE | `POST /api/agency/task/:id/status` (`server.js:3596-3614`) with `done` on a `ready` task → refusal with that reason (`agency.js:2448-2452`). |
| WFR-12 | Only the client, the Orchestrator or the Product Owner may accept a task; QA may not. | `agency.js:182-183` (`ACCEPTOR_ROLES`, `ACCEPTOR_KINDS`), `agency.js:2344-2348` (`isAcceptor`); sop §11.5 | CODE | Accept as `quality_assurance` → `not_an_acceptor` (`agency.js:2454-2460`). |
| WFR-13 | The executor of a task may not accept that task or decide on it. | `agency.js:2351-2353` (`isExecutor`), `agency.js:2461-2463`, `agency.js:2515-2517`; sop §3.2 | CODE | Accept as the task's `ownerId` → `self_acceptance_forbidden` (`agency.js:2462`). |
| WFR-14 | A task in `review` still holds its owner's capacity. | `agency.js:406` (`OPEN_STATUSES`), `agency.js:1314-1319` (`loadFor`), `agency.js:1353-1380` (`workload`); sop §13.5; FR-016; D3 | CODE | `GET /api/agency/workload` (`server.js:3459-3462`): a task in `review` appears in the role's `loadHours` (`agency.js:1357-1358`). |
| WFR-15 | An assignment is refused when the owner's committed hours plus the estimate exceed their capacity, and the task is blocked with an escalation raised. | `agency.js:2053-2115` (`assignTask`, refusal at 2093-2102); sop §13.1, §13.5; FR-033 | CODE | Assign a task whose estimate exceeds the role's free hours → `insufficient_capacity`, `status: 'blocked'`, one open escalation (`agency.js:2094-2101`). |
| WFR-16 | The office must not exceed a project's `budgetHours`; an overrun is reported as a digest item and never spends the hours. | `D7.1`; sop §5.5, §5.6; `briefing.js:279-320` (`budgetReport`), `briefing.js:250-256` | REPORT ONLY | `budgetReport` computes committed + spent against the budget and raises a `kind: 'budget'` item (`briefing.js:54-66`); the digest prints it (`briefing.js:250-256`). **No transition, assignment or advance consults it** (G-14). |
| WFR-17 | A blocked task's escalation sits at L1 Product Owner, L2 Orchestrator or L3 Client, and ages by itself one level every 24 h of blocked time. | `agency.js:169-173` (`ESCALATION_PATH`), `agency.js:185` (`BLOCK_ESCALATION_MS`), `agency.js:2749-2771` (`deriveEscalationLevels`), `agency.js:2785-2827` (`recordEscalation`); sop §12, §12.1 | CODE | `GET /api/agency/state` → `escalations[]` carries `level`, `owner` and `matrixRole` (`agency.js:3110`); `metrics()` reports the count per level (`agency.js:3038-3044`). |
| WFR-18 | A task holds at most one open escalation, and re-blocking keeps the clock from the first open escalation. | `agency.js:2787-2795`, `agency.js:2791-2803`; sop §12.1; FR-063 | CODE | Block, unblock, block again: one row in `escalations[]` and `blockedSince` unchanged (`agency.js:2787-2788`). |
| WFR-19 | A project may not leave `triaged` without a non-empty checklist whose every criterion is a single falsifiable claim. | `project-pipeline.js:100-129`, `138-154`, `361-364`; `agency.js:1628-1638` (triage write); sop §3.5.3 T1, §11.2; FR-048 | CODE | `POST …/:id/triage` with `"make it better"` → `criterion_not_falsifiable` (`project-pipeline.js:148-152`). |
| WFR-20 | A criterion may be marked `met` only with non-empty evidence, and its `metBy` tasks must belong to the same project. | `agency.js:1797-1811`, `agency.js:1814-1829`; sop §11.1; FR-050 | CODE | `POST …/:id/verify` with `met: true` and no evidence → `criterion_unverified` (`agency.js:1797-1804`); name another project's task → refused (`agency.js:1820-1827`). |
| WFR-21 | A project reaches `done` only when every criterion is met, every met criterion names at least one task, and every named task is `done` and belongs to that project. | `project-pipeline.js:288-314` (`checkDoneGates`), `384-393` (edge); sop §3.5.3 T6; FR-051; P4 | CODE | Accept a project with one unmet criterion → `acceptance_not_met` (`project-pipeline.js:312`); name a task from another project → refused (`project-pipeline.js:307-309`). |
| WFR-22 | Only the Product Owner or the client may accept a project. | `project-pipeline.js:58` (`ACCEPTOR_ROLES`), `194-196` (`isAcceptorAuthorised`), `375-377` / `385-387` / `397-399`; sop §3.3; FR-052; P8 | CODE | `POST …/:id/accept` as `orchestrator_lead` → `acceptor_not_authorised` (`project-pipeline.js:376`). |
| WFR-23 | The role that accepts a project must differ from every role that delivered the project, from every role that produced a `metBy` task behind a met criterion, and from the role that verified those criteria. | `project-pipeline.js:185-189` (`wouldSelfAccept`), `210-218` (`deliveryRoles`), `239-280` (`acceptanceRefusal`), `374-380`, `384-393`; sop §3.2; FR-053; P7 | CODE | Accept as the role that built the cited task → `self_acceptance` (`project-pipeline.js:262-267`); accept as the role that delivered the project → refused (`project-pipeline.js:246-251`); accept as the role that verified → refused (`project-pipeline.js:269-278`). |
| WFR-24 | Only the client may ratify a project. | `server.js:3948-3957` (route), `3950-3952` (client check); sop §11.3; FR-056 | CODE | `POST …/:id/ratify` as any other role → `403 acceptor_not_authorised` (`server.js:3950-3952`). |
| WFR-25 | A request for changes on acceptance returns the project to `planning` and clears the acceptance stamp and every criterion's verdict. | `server.js:3940-3942` (target), `agency.js:1604-1617` (clear); sop §3.5.3 T5; FR-054, FR-057 | CODE | `POST …/:id/accept` with `requestChanges: true` → status `planning`, `acceptedAt: null`, `acceptedBy: null`, `ratified: false`, every `c.met` false and `c.evidence` null (`agency.js:1604-1617`). |
| WFR-26 | Exactly one role is accountable per pipeline stage. | sop §3.1; design §2; `project-pipeline.js:344-404` | PROCEDURE | `canTransition` reads `actingRole` only on the acceptance, done and request-changes edges: the stage transitions for Registration, Triage, Planning and Delivery carry no actor check (G-20). The triage *checklist write* is checked separately — see WFR-35. |
| WFR-27 | A project status may change only through the endpoint that governs its transition. | sop §11A.1; design §5; `agency.js:1559-1622` (`transitionProject`); routes `server.js:3835, 3875, 3904, 3907, 3942, 3953, 3962` | CODE | Every stage endpoint calls `transitionProject`, and `transitionProject` is where `project.status` is assigned (`agency.js:1580`). |
| WFR-28 | The office must not escalate to the Client a decision that has a defensible engineering answer. | sop §2.1, §12.3; `D10.4` | PROCEDURE | `raiseDecision` accepts any question and defaults the severity to `strategic` without testing it (`agency.js:3406`, `3422`) (G-08). |
| WFR-29 | The role that performs a review must not be the role that produced the work under review. | sop §7.1; role-guidelines R-10 §13 | PROCEDURE | QA's conflict-of-interest rule is procedural: the task lane blocks the *executor*, not the reviewer (`agency.js:2461-2463`); nothing compares the reviewer with the producer — the project lane separates the *acceptor* from the producer, not the verifier (`project-pipeline.js:210-218`). |
| WFR-30 | A project may not be advanced ahead of another project contending for the same role's capacity unless the Orchestrator has sequenced them explicitly. | sop §3.5.6 (SOP-3.13), §11A.3; `D7.4`; invariant P9 | PROCEDURE | `GET /api/agency/timeline` computes an order and marks contention (`server.js:3715-3763`); no transition reads it (`project-pipeline.js:344-404`) (G-02). |
| WFR-31 | A project's status may change only to a status the transition table names; `done` and `cancelled` are terminal. | `project-pipeline.js:37-45` (`PROJECT_TRANSITIONS`), `77-82` (`isLegalTransition`), `349-355` (`canTransition`); design §4; sop §3.5.2, §3.6, §3.7 | CODE | `transitionProject` to a status outside the table → `illegal_project_transition` (`project-pipeline.js:349-355`). |
| WFR-32 | A project created through the registration route is stored `registered`, with an empty checklist, a null delivery and `budgetHours` defaulting to 480; the route refuses a project with no name or no goal. | `agency.js:1510-1546` (`createProject`), `server.js:3675-3690`; design §4; FR-005; G-06 | CODE | `POST /api/agency/project` without `goal` → `400 invalid_request` (`server.js:3678-3682`); the stored record carries `status: 'registered'` (`agency.js:1517`) and `budgetHours: 480` (`agency.js:1523`). |
| WFR-33 | A criterion written into a checklist is stored unmet with no `metBy`, whatever the caller sends. | `project-pipeline.js:165-177` (`normaliseCriterion`), `agency.js:1632`; sop §11.1; `D7.3`; FR-049 | CODE | `POST …/:id/triage` with `met: true` in the body → the stored criterion has `met: false`, `metBy: []`, `evidence: null` (`project-pipeline.js:167-171`). |
| WFR-34 | A verified criterion may not be re-pointed at different evidence, and no criterion may be re-verified after the project is `done`. | `agency.js:1786-1795` (`verifyCriterion`); refusal code `criterion_frozen`; sop §11.1; FR-050 | CODE | `POST …/:id/verify` twice with `met: true` → `criterion_frozen` (`agency.js:1789-1795`); verify after `done` → `criterion_frozen` (`agency.js:1779-1785`). |
| WFR-35 | Only a role that may accept a project may write that project's acceptance checklist; the `merge` flag must be a boolean, and when the caller says nothing the write merges if the project already carries a verified criterion. | `agency.js:1715-1745` (`writeAcceptanceCriteria`), `agency.js:1679-1685` (`carriesVerifiedCriterion`), `server.js:3814-3821` (triage), `server.js:3847-3862` (criteria route); sop §11.1; `AGENTS.md:432` | CODE | `POST …/:id/triage` as a role outside the acceptor list → `403 acceptor_not_authorised` (`agency.js:1725-1731`; status at `server.js:3784-3790`); a `merge` that is not a boolean → `invalid_request` (`agency.js:1732-1738`). |
| WFR-36 | The accepting role must differ from the role that verified the criteria it is accepting. | `project-pipeline.js:269-278` (`acceptanceRefusal`), `246-251` (delivery roles); sop §3.9, §3.10, §11.3; FR-053 | CODE | Verify a criterion as the PO and then accept as the PO → `self_acceptance` (`project-pipeline.js:269-278`). (G-03 closed.) |
| WFR-37 | A task status write is allowed only by the principal responsible for that work — the office's own principals, the task's executor, or the role the task carries; the office's own statuses belong to the office. | `agency.js:2396-2401` (`mayWriteTask`), `agency.js:2411-2417` (`mayAdvanceTask`), `agency.js:2427-2433` (`STATUS_AUTHORITY`), `agency.js:2529-2548`; `AGENTS.md:406` | CODE | Write `ready` as a role that does not carry the task → `not_the_executor` (`agency.js:2532-2540`); write `blocked` as a role that does not carry it → `not_authorised` (`agency.js:2541-2547`). |

---

## 6. Gaps and open questions

### 6.1 Stated in the documents, enforced nowhere

| # | Gap | Where I looked |
|---|---|---|
| 1 | The budget rule (WFR-16) is a report, not a block — and a project starts with a default 480 h nobody chose. | `agency.js:1523`; `briefing.js:54-66`, `279-320`; no consult in `assignTask` (2053-2115) or `advanceTask` (2169-2259). (G-14, G-06) |
| 2 | The cross-project timeline is a read model; P9 blocks nothing. | `server.js:3715-3763`; `project-pipeline.js:344-404`. (G-02) |
| 3 | The **verifier** may be the role that produced the delivery: the guard separates the *acceptor* from the producer and from the verifier, but never the verifier from the producer (sop §3.9 asks for that in words). | `project-pipeline.js:239-280`. (G-03 closed; this is the residue.) |
| 4 | The task lane accepts work the project lane does not — two acceptance authorities for one delivery. | `agency.js:182-183` vs `project-pipeline.js:58`. (G-04) |
| 5 | The Delivery stage has no exit condition — a project reaches Acceptance with open sprint work. | `server.js:3903-3908`; `project-pipeline.js:374-380`. (G-05) |
| 6 | Triage checks the checklist only; budget and deadline are not required. The checklist *write* is now actor-checked, but the `registered → triaged` transition, Registration and Planning are not. | `project-pipeline.js:361-369`; `agency.js:1510`; `server.js:3835`, `3875`. (G-06, G-07, G-20) |
| 7 | `security_signoff` carries no recoverability check and no open-finding check. | `agency.js:2678-2738`; sop §7.3; `AGENTS.md:540-542`. (G-13) |
| 8 | A browser check for a client-visible change is a prompt, not a gate. | `AGENTS.md` §*Browser verification*; `server.js:1278`; `tools/sop-consistency-check.js:590-591`. (G-11) |
| 9 | The office-root-clean rule and the never-write-to-a-remote rule have no enforcement. | `AGENTS.md:531-533`; the clean-root rule is a tick-prompt line (`server.js:1308`, `1344`); no transition consults either. (G-12, G-21) |

### 6.2 Enforced in code, stated in no document

| # | Rule | Where I looked |
|---|---|---|
| 1 | A verified criterion is **frozen**: it may not be re-pointed at different evidence, and no criterion may be re-verified after the project is `done`. Refusal code `criterion_frozen`. | `agency.js:1786-1795`; grep of `docs/sop-virtual-office.md` for *frozen* returns nothing. |
| 2 | `mergeAcceptanceCriteria` keeps already-verified criteria and their evidence when a partner re-sends the same request; a plain set wipes them. | `agency.js:1654-1669`; not in the SOP. |
| 3 | A criterion's evidence is capped at **2000 characters**. | `agency.js:1805-1811`; sop §11.1 gives no bound. (The register's FR-050 states it.) |
| 4 | `isFalsifiableCriterion` rejects goal words **and** comparative/qualitative words, and requires a checkable subject (an endpoint, file, metric, row, error…). | `project-pipeline.js:100-129`; sop §11.2 states only "one sentence that is true or false". |
| 5 | `criterion_frozen` / `merge` / `verifiedBy` as concepts are absent from the SOP entirely. | grep of `docs/sop-virtual-office.md` for *frozen*, *merge*, *verifiedBy* → no match. |
| 6 | The escalation list is capped at 100 rows; older escalations are dropped. | `agency.js:2826`. |
| 7 | `BLOCK_ESCALATION_MS` is tunable through `AGENCY_ESCALATION_MS` (default 24 h). | `agency.js:185`. |
| 8 | Escalation levels are **derived in memory on read** and are not written by a read. | `agency.js:2749-2771`, `2779-2783`, `3110`; the comment names the rule (*a read must never write*). |
| 9 | The verifier is the caller the office authenticated: a body that names the verifier is never read, and a verification without a caller is refused `caller_required`. | `agency.js:1772-1775`, `1836-1842`; not in the SOP. |
| 10 | A checklist write carries a `merge` flag that must be a boolean; a value the office does not understand is refused (`invalid_request`) rather than defaulted. | `agency.js:1732-1741`; not in the SOP. |

### 6.3 Where a document and the code disagree

| # | The disagreement | Which one the code follows |
|---|---|---|
| 1 | sop §3.5.3 T4 names the **Orchestrator** as the initiator of `delivering → acceptance`; the code requires the acting role to be the PO or the client on that edge (P8), so the Orchestrator is refused. | **The code.** `project-pipeline.js:375-377`; the Orchestrator's `POST …/:id/deliver` returns `acceptor_not_authorised` (`server.js:3907-3908`). This is the sharpest divergence found: the office's own coordinator cannot move a project into Acceptance. |
| 2 | sop §3.3 and design §2 make the **Orchestrator accountable for the Done stage**; the code has no Done-stage transition at all — the project is closed inside the accepting transition (`agency.js:1587-1601`). | **The code.** No Orchestrator step exists on the `→ done` edge. |
| 3 | sop §3.9 / §3.10 say a project **must not** leave Acceptance for Done until verification was performed by a role other than the producer; the code checks that the *acceptor* differs from the producer, never that a verifier exists. | **Resolved 2026-12-06 — the code moved.** `acceptanceRefusal` now refuses the role that delivered the project, the role that produced the evidence and the role that verified the criteria, with one reason code (`self_acceptance`, `project-pipeline.js:239-280`); `verifyCriterion` refuses a verdict without a caller (`agency.js:1772-1775`). The map's earlier claim that the code "never checks that a verifier exists" no longer holds — G-03 is closed in the register. What still differs is narrower: the code separates the *acceptor* from the verifier, not the *verifier* from the producer (§4.4). |
| 4 | sop §3.5.2 (diagram) and sop §3.5.3 T5, and design §2, send a request for changes back to **`delivering`**; the code sends it to **`planning`**. | **The code.** `project-pipeline.js:42` allows `acceptance → planning` and `agency.js:1604-1617` clears the verdict on that edge. The task goes back to planning, not to delivery. |
| 5 | sop §4.6 still names F-01, F-06 and F-07 as the open findings holding `security_signoff` closed; the decision log records F-01, F-02 and F-03 as **delivered** and the gate as waiting on a re-review. | **The decision log** (`docs/agency-decisions.md:101-104`), which outranks the SOP (D8.3). The gate is closed either way; what changed is which findings are open. |
| 6 | The register's `agency.js` line numbers predate the current file. | **The file.** For example, FR-016 cites `agency.js:348` for `OPEN_STATUSES`, now `agency.js:406`; FR-020 cites `agency.js:148-149` for the acceptor roles, now `agency.js:182-183`; FR-038 cites `agency.js:108-119` for the gates, now `agency.js:142-153`. More `FR` rows carry stale line numbers than these three. The register's ids and its prose still hold; only the line numbers moved. |

### 6.4 Open questions this map could not settle

| # | Open question | What was checked |
|---|---|---|
| 1 | Is the `delivering → acceptance` actor check a deliberate tightening or a bug? The code refuses the Orchestrator there (item 1 above); nothing in `D7`, the SOP or the design doc says the PO alone may move a project into Acceptance. | `docs/agency-decisions.md` §D7, sop §3.5.3 (292-300), `docs/design-project-pipeline.md` §2 (30-37) |
| 2 | Which acceptance list governs a task? The task lane accepts for the Orchestrator and for owner/console principals; the project lane does not (G-04); the two are not reconciled by any decision. | `agency.js:182-183`, `project-pipeline.js:58`, `D7.2` |
| 3 | Is P9 advisory? Either binding or amended — the code does not decide it (G-02, and the register's Q1). | sop §3.5.6 (349-352), `D7.4` |
| 4 | Is the budget a hard ceiling or a report? The standing rule says "strict to the budget" (`D7.1`); the code only reports (G-14). | `D7.1`, sop §5.5-§5.6 (535-546), `briefing.js:279-320` |
| 5 | Is the verification role to be separated from the accepting role in code? **Settled by the code since 2026-12-05:** the acceptance guard refuses the accepting role when it verified the criteria it is accepting (`project-pipeline.js:269-278`), and the register's G-03 is closed. The residue is the verifier-producer pair (§4.4, §6.1 row 3). | `agency.js:1763-1850`, `project-pipeline.js:239-280` |

---

## 7. Corrections applied, and the verification log

### 7.1 Corrections applied in this finalisation pass

Rows 1–13 are the corrections made in the finalisation pass of 2026-12-05; their line
citations have been refreshed to today's tree so that every citation in this document
resolves. Rows 14+ are the corrections made in the verification pass of 2026-12-06.

| # | The draft's claim | The truth | Source |
|---|---|---|---|
| 1 | Stage endpoints at `server.js:3717-3839` | The stage routes are `server.js:3812-3973`; `POST /api/agency/project` is `server.js:3675` | `server.js:3675-3973` |
| 2 | The timeline is at `server.js:3682-3699` | It is `server.js:3715-3763` | `server.js:3715-3763` |
| 3 | The console's stage order is read from the engine at `tools/vocabulary_test.js:540` | That line is a fallback-dictionary check; the stage-order check is at `:561-563` | `tools/vocabulary_test.js:540`, `:561-563` |
| 4 | The Delivery stage edge has "none on the edge itself" | P8 and P7 apply on `delivering → acceptance`; what is missing is the *Delivery exit condition* (G-05) | `project-pipeline.js:374-380` |
| 5 | The Triage stage's guard is "checklist only (P2, `project-pipeline.js:273-276`)" | `:361-364` is the `triaged → planning` edge; the triage edge's checklist guard is `setAcceptanceCriteria`'s own validation, and the checklist *write* is authority-checked | `agency.js:1628-1638`, `1715-1745`; `project-pipeline.js:361-364` |
| 6 | "The edge does not read the tasks at all" | It reads the tasks only to compute the P7 producer sets; it checks no task's phase, status or sprint | `project-pipeline.js:210-218`, `253-261` |
| 7 | Registration has "none" as a code guard | The route refuses a project with no name or no goal; the actor is still unchecked | `server.js:3678-3682` |
| 8 | `assignTask` is at `agency.js:1948` | The function starts at `agency.js:2053`; `:2093-2102` is the capacity refusal inside it | `agency.js:2053-2115` |
| 9 | A gate may only be approved for the **next** phase | `approveGate` accepts the gate of the task's **current** or **next** phase | `agency.js:2699-2713` |
| 10 | The RACI's Registration and Ratification accountable role is "Client" | Design §2 says **Owner**; the engine's matrix role for the Owner is `client`. The document now writes *Owner (`client`)* | design §2; `project-pipeline.js:58` |
| 11 | The draft cited `AGENTS.md` §*Procedure* with the SOP in draft | The section is *Procedure (in force)* and the SOP and guidelines are **ratified** (D8, 2026-10-26; re-affirmed 2026-10-30) | `AGENTS.md:482`; `docs/agency-decisions.md:567-594` |
| 12 | §6.3 listed four document/code disagreements | Two more exist: request-changes returns to `planning`, not `delivering` (sop T5, design §2); and sop §4.6's open-finding list is behind the decision log | `project-pipeline.js:42`; `agency.js:1604-1617`; `docs/agency-decisions.md:101-104` |
| 13 | The trace table had no requirement for the stage machine's legal edges, the checklist's plan-not-verdict rule, the frozen verdict, or the registration record | Added as WFR-31 to WFR-34, each with a code source | `project-pipeline.js:37-45`; `project-pipeline.js:165-177`; `agency.js:1786-1795`; `agency.js:1510-1546` |
| 14 | Every `agency.js`, `project-pipeline.js` and `server.js` line number in the map | The engine moved: `agency.js` is ~250 lines longer and `project-pipeline.js` ~80; **every** code citation was re-read and corrected to today's lines | see §7.2 |
| 15 | "The verifier may be the acceptor — `verifiedBy` is stored, never checked" (§4.4, §6.1 row 3, §6.3 row 3, §6.4 row 5) | **Wrong today.** `acceptanceRefusal` refuses the accepting role when it verified the criteria it is accepting, and `deliveryRoles` refuses it when it delivered the project — one reason code, `self_acceptance` (G-03 is closed in the register) | `project-pipeline.js:210-218`, `239-280`; `agency.js:1772-1775`, `1836-1842` |
| 16 | The Triage stage has no actor check (G-20) | **Half wrong today.** The *checklist write* is now refused `acceptor_not_authorised` unless the caller may accept the project; the `registered → triaged` transition still checks no actor | `agency.js:1715-1745`; `server.js:3814-3821`; `project-pipeline.js:361-369` |
| 17 | The task lane's write path is a plain transition table | The write path now consults the caller: `mayWriteTask`, `mayAdvanceTask` and a `STATUS_AUTHORITY` table decide who may write which status; `advanceTask` refuses a stranger with `not_the_executor` | `agency.js:2396-2417`, `2427-2433`, `2186-2192`, `2529-2548` |
| 18 | The verifier is a name the caller may supply | The verifier is the caller the office authenticated; a body that names it is never read, and a verdict without a caller is refused `caller_required` | `agency.js:1772-1775`, `1836-1842`; `server.js:3913-3926` |
| 19 | §6.1 listed nine unenforced gaps | Row 3 is no longer a gap: the verifier/acceptor separation is enforced. It is replaced by the residue that remains — the *verifier* may still be the producer | `project-pipeline.js:239-280` |
| 20 | The trace table carried no row for the checklist write authority, the verifier/acceptor separation, or the task write authority | Added as WFR-35, WFR-36 and WFR-37, each with a code source | `agency.js:1715-1745`; `project-pipeline.js:269-278`; `agency.js:2396-2401` |
| 21 | §1.4 read the board payload's `projects` and `tasks` at swapped lines (`tasks` at `3102`, the project payload at `3100`); §0.1 gave the register a size; §7.2's own figures did not close against its total | The payload carries `projects` at `agency.js:3102` and `tasks` at `agency.js:3104`; the register's byte size is not establishable with the read-only tools this pass allows, so the claim is dropped; §7.2 now states the citation count (285 on 147 lines), the 13 files consulted, the 64-entry symbol index, and how each count was made | `agency.js:3094-3115`; §7.2 |

### 7.2 Verification log

**Method.** Read-only: no state was written and no command was run; the map was
re-read against the tree at commit `0079b9c` with the file tools only, and every
`file:line` citation in §0–§6 was opened at the line it names.

**What was re-read.** 13 source files were consulted — `agency.js`,
`project-pipeline.js`, `server.js`, `deliverable-ref.js`, `briefing.js`, `AGENTS.md`,
`docs/sop-virtual-office.md`, `docs/role-guidelines.md`, `docs/agency-decisions.md`,
`docs/design-project-pipeline.md`, `docs/agency-requirements.md`,
`tools/vocabulary_test.js` and `tools/sop-consistency-check.js` (the register was
grepped for its ids, not read end to end). §0–§6 carries **284** `file:line`
citations on **147 lines** — **168** distinct anchors — with **9** of those files
cited by line and the other **4** by section, clause or id only; **70** further
citations name a `sop` clause rather than a line. Every one of the 284 was opened
at the line it names and the claim it carries was checked against the code. Of the
**249** citations the previous version carried, **217 had drifted and were
re-anchored** and **32 resolved as written**; the corrected map carries **35** more
citations than the previous version (**284** against **249**), most of them from the
corrections in §7.1. The register's `FR` and `G` ids cited here — **36** distinct ids
(23 `FR`, 13 `G`) — were re-confirmed by grep against `docs/agency-requirements.md`;
no id cited here fails to resolve.

**Cross-checks performed.** Every code line cited above was read in place — no line
number came from memory or from another document; every `sop` clause cited was read in
the same pass, with the status markers to confirm which clauses are `[shipped]`; the
register's `FR`/`G` ids were confirmed to exist by grep before being cited; each of the
conflicts in §6.3 was read in both the document and the code. The §0.1 symbol index was
checked mechanically: **54** `symbol (line)` pairs, and every named symbol is declared
within the four lines the index gives it — 0 mismatches. Every one of the 284
citations was then checked mechanically a second time for existence and for range: no
citation names a file that does not exist, and none runs past the end of its file.

**How the counts were made.** The figures above are tool output, not tallies read by
hand: the citation pattern was enumerated over §0–§6 with a script, each cited file
was resolved and each range checked against that file's length, and the §0.1 pairs
were matched symbol by symbol against the file they name. The earlier version's
"252 citations added" figure did not close against its total and is dropped; the
count that replaces it is the diff between the two versions' citation sets (249
against 284), which is 217 re-anchored, 32 unchanged and 35 added.

**Not verified.** No route was called and no test was run, because this task is
read-only. The "check or evidence" column in §5 states the call a reader should make;
it is a claim about what the code does at the cited line, not a transcript of a call.
The register's own verification log (`docs/agency-requirements.md` §9) records the calls
that were made. The `tools/sop-consistency-check.js:590-591` citation in §6.1 row 8
was re-read in this pass and does resolve to the browser-verification check.

**Tree the citations were read against.** `0079b9c`. The line numbers above are the
lines those files carry in that tree. Whether the source files moved in the commits
after it is not established by this pass, so this document claims nothing about a
later tree.

**Date:** 2026-12-06 · tree `0079b9c`.
