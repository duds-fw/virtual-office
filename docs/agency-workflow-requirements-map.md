# Agency Workflow & Requirements Map — Virtual Office
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

Owner: Business Enablement (`business_enablement`, roster id `be`) · Task: *Map agency workflow & requirements* ·
**Re-verified against the code on 2026-12-05** (previous pass: 2026-11-09).

**Modules re-read in full on 2026-12-05:** `agency.js`, `project-pipeline.js`, `capacity.js`,
`deliverable-ref.js`, `server.js` (routes), `activity-journal.js`, `briefing.js`,
`office-paths.js`, `tools/sop-consistency-check.js`, `tools/deliverable_ref_check.js`,
`public/shift-layer.js`, `public/index.html`, `.gitignore`, `docs/design-project-pipeline.md`,
`docs/agency-requirements.md`, `docs/agency-workflow-requirements.md`,
`docs/agency-decisions.md`, `docs/agency-data-model.md` §6.

Purpose: map the office's agency workflow (project stages, task phases) to the code and
documents that enforce it, and index the functional requirements, invariants, gates and
capacity rules with their status, owner and open gaps.
Status vocabulary: **shipped** = code enforces it today; **partial** = code does part of it;
**designed** = specified but not enforced. "Owner role" is the accountable RACI role
(`docs/design-project-pipeline.md` §2, table `:45-54`), not the implementing engineer;
implementation is by `software_engineer` unless noted.

**What changed since 2026-11-09.**
1. `server.js` grew ~70 lines *during this pass* (it moved twice while the map was being
   written). Every `server.js` citation below is a **route name** — the stable anchor — with
   the line range as read on 2026-12-05. `agency.js` and `project-pipeline.js` only grew;
   every one of their line citations was re-read and confirmed.
2. `deliverable-ref.js` now **resolves** a deliverable's `ref`: a path must name an existing
   file under the office root (`deliverable-ref.js:165-193`), and a qualified `repo:sha` is
   checked with `git cat-file -e` in the repository it names (`:208-225`, `:267-287`).
   G-19/FR-046 therefore moved from *unenforced* to **partial**: a **bare office SHA is still
   recorded, not resolved** (`:271-272`).
3. The F-01/F-02/F-03 fixes behind the closed `security_signoff` gate are recorded as
   **delivered** (`docs/agency-decisions.md:103-104`); the gate stays closed pending a
   re-review, so the old map's "closed pending F-01/F-02/F-03 fixes" was one step stale.
4. `capacity.js` is **not** the office's "who may take what" rule — that rule lives in
   `agency.js`. `capacity.js` is the host/quota/token-plan read model (`capacity.js:18`,
   `:83-266`; FR-065). The old map cited `agency.js` for every capacity rule and was right;
   the framing in the brief was not.

## 1. Current agency workflow stages and lifecycle

### 1.1 Project pipeline (six stages, plus `cancelled`)

Legal transitions: `project-pipeline.js:37-45` (`registered → triaged → planning → delivering
→ acceptance → done`, `cancelled` from any live stage; `done`/`cancelled` terminal). Status
vocabulary `:18-26`; `active` is a derived alias only (`:29`). Migration repairs legacy
`active` to `delivering`: `project-pipeline.js:385-419`, `agency.js:migrateLegacyState()`
(`:689-698`).

| stage | entry → exit | accountable (RACI) | code guard |
|---|---|---|---|
| Registration | ask exists → `registered` | owner | `createProject` writes `registered` (`agency.js:1475-1511`, `:1482`); the HTTP route refuses a project with no name/goal (`server.js:POST /api/agency/project`); no acting-role check (G-07) |
| Triage | `registered → triaged` | Product Owner | `writeAcceptanceCriteria` + falsifiable checklist (`agency.js:1715-1745`; `project-pipeline.js:100-129`, `:138-154`); the checklist is written by the roles that may accept the project — PO or client — and any other caller is refused `acceptor_not_authorised`; endpoint `server.js:POST /api/agency/project/:id/triage`; no actor check on the transition itself (G-07) |
| Planning | `triaged → planning` | PO + Orchestrator | P2 checklist on the edge (`project-pipeline.js:273-276`) + P1 no active sprint (`:232-240`, `:280-281`; `agency.js:1773-1775`); sprint opened by `server.js:POST /api/agency/project/:id/plan`; no actor check (G-20) |
| Delivery | `planning → delivering → acceptance` | phase-matched roles | task gates + P3 only (`agency.js:2024-2097`, `:2200-2288`); **no stage gate** (G-05) |
| Acceptance | `delivering → acceptance → done` | PO (QA verifies) | P8 acceptor role + P7 no self-acceptance (`project-pipeline.js:285-302`, `:181-185`); verification not separated (G-03) |
| Done | accepted → closed | Orchestrator | P4: criteria met, `metBy` tasks done & in-project (`project-pipeline.js:200-226`, `:323-324`); the project's sprints close with it (`agency.js:1564-1566`, `:1839-1850`) |

Stage endpoints `server.js:POST /api/agency/project/:id/{triage,plan,deliver,verify,accept,
ratify,cancel}` (lines 3785-3924 as of 2026-12-05) drive the machine through
`agency.js:transitionProject()` (`:1524-1582`); ratification is client-only
(`server.js:POST …/ratify`). Registration, Triage, Planning and Delivery are enforced as
preconditions only; the RACI actor is checked only on the acceptance, done and
request-changes edges (`project-pipeline.js:285-332`) — gap **G-20**.

### 1.2 Task phases and closure

Seven task phases (`Planning … Operations`): `agency.js:88`; phase→role table `PHASE_ROLE`
`agency.js:100-108`; phase eligibility `agency.js:1187-1189`; one sprint per project
(`:1262-1265`).

| task phase | entry → exit | accountable role (`PHASE_ROLE`) | guard |
|---|---|---|---|
| Planning | backlog/ready → ready | `product_owner_product_manager` | estimate + role eligibility on create (`agency.js:1858-1874`); advance one phase at a time (`:2088-2093`, `:2859-2870`) |
| Analysis | ready → ready | `business_enablement` | advance rule only; no gate |
| Design | ready → ready | `ui_ux_designer` | advance rule only; no gate |
| Development | ready → ready (gated) | `software_engineer` | `design_approval` before entry (`agency.js:2079-2086`); approvers `:112-116` |
| Review | ready → ready | `quality_assurance` | no gate; the acceptance lane opens here (`agency.js:2278-2286`) |
| Deployment | ready → ready (gated) | `devops_sre` | `security_signoff` before entry (`agency.js:2079-2086`; **closed**); approvers `:117-121` |
| Operations | ready → done | `it_support_service_desk` | P3 deliverable required at the last phase (`agency.js:2032-2055`); gate-free |

Closure happens two ways: `advanceTask` reaching the last phase with a deliverable
(`agency.js:2024-2097`, done branch `:2032-2076`) or a non-executor acceptor closing a task
in `review` (`:2200-2255`); a plain status write to `done` is refused with
`completion_requires_advance` (`:2202-2211`). `review` is the only lane entry
(`in_progress → review`, `:2278-2286`) with exits `done` or `in_progress` (`:428-432`,
`:2257-2277`).

## 2. Requirements table

Source requirements are `docs/agency-requirements.md` (FR-001 … FR-084, FR-N01 … FR-N19).
Rows group them by workflow area; every id is indexed, and a group whose members differ in
status is split.

| area (FRs) | status / where | owner role | gap |
|---|---|---|---|
| Board & state (`001`–`005`, `084`) | shipped: atomic rename `agency.js:1080-1111`; merge-on-write `:903-990`; unparsable state kept `:607-612`; migration `:689-698`, `project-pipeline.js:385-419` | orchestrator_lead (custodian) | data-model disagreements in `agency-data-model.md` §6 (`:376-506`) |
| Sprints (`008`–`013`) | shipped: P1 no sprint before planning `agency.js:1773-1775`; close-and-roll `:1783-1788`; close-while-active + reason `:1813-1826`; scope check `:1869`, `:2856`; close route `server.js:POST /api/agency/sprint/:id/close` | PO + Orchestrator | **G-16** no `409 duplicate_active_sprint` intent |
| Task status lane (`014`–`029`, `083`) | shipped: vocabulary `agency.js:402`, validation `:1176-1178`, `:2334`, `:2974`; advance `:2024-2097`; lane `:2200-2288`; cancellation `:3026-3038`; role repair `:636-653` | software_engineer / QA | **G-09** cancel deletes record; **G-04** acceptor lists differ |
| Capacity (`030`–`037`) | shipped: load over `ready/in_progress/review` `agency.js:375`, `:1279-1284`; over-capacity refusal `:1948-1957`; oldest-first dispatch `:1984-2012`; managers non-staffable `:1195-1198`, `:1232-1240`; catalogue capacity `:243-270`, `:311` | orchestrator_lead (staffing) | **G-17** catalogue-order fallback; budget not consulted — **G-14** |
| Gates (`038`–`044`) | shipped: `GATES` `agency.js:111-122`, approval checks `:2394-2454`, blocked advance `:2079-2086`, acceptance block `:2226-2235` | UX / PO (`design`); NetSec / SOC (`security`) | **`security_signoff` closed** (fixes delivered, re-review outstanding); **G-13** no recoverability check |
| Deliverables & acceptance (`045`–`059`, `085`) | shipped, except **FR-046 partial**: a code deliverable needs `ref` `agency.js:2046-2055`, `:2247-2249`, `:2915-2921`, and the ref is now *resolved* (`deliverable-ref.js:267-287`); a qualified `repo:sha` is checked (`:208-225`); stage endpoints `server.js:POST …/{deliver,verify,accept,ratify,cancel}`; P7/P8 `project-pipeline.js:285-302`; the checklist is written only by the roles that may accept the project — `writeAcceptanceCriteria`, `agency.js:1715-1745` — and a write that says nothing about merging keeps a criterion the office has verified | Product Owner / client | **G-03** verify vs accept same role; **G-05** no delivery exit; **G-19** bare office SHA unverified |
| Token budgets & escalation (`060`–`065`) | shipped: per-role cap default 4,000,000 `agency.js:171-186`, exhausted handling `:1916-1931`, escalation level formula `:2465-2487`, `:2501-2543`; read model `capacity.js:18`, `:83-266` | orchestrator_lead (monitoring) | **G-15** no structured `blockedCause` |
| Journal & console (`066`–`082`) | shipped: append-only journal `activity-journal.js:22`, `:45-58`, `:76-99`; vocabulary endpoint `agency.js:3243-3302` + `server.js:GET /api/agency/vocabulary`; timeline `server.js:GET /api/agency/timeline`; state route `server.js:GET /api/agency/state` | frontend / engine | **G-10** board vs journal authority; **G-18** console writes on task route |
| NFRs enforced by code (`N01`, `N05`, `N06`, `N10`–`N12`, `N14`, `N17`) | shipped: token cap `agency.js:171-186`; read purity `:2624-2630`, `:2810-2813`; atomic write `:1080-1111`; `state/` ignored `.gitignore:3`; paths owner `office-paths.js:26-30`, `:54-59`; no-SKIP guard `tools/sop-consistency-check.js:605-625`; no false-compliance claim `:249-275`; error envelope `server.js:sendError` | orchestrator_lead / DevOps-SRE | — |
| NFRs reported but not enforced (`N07`, `N08`, `N13`, `N15`, `N18`) | partial: a code deliverable needs a SHA but nothing checks the commit exists (`agency.js:2046-2055`; `deliverable-ref.js:271-272`); overrun reported `briefing.js:286-310`, `project-pipeline.js:362` but never refused; office-root clean is a prompt (`server.js` tick prompt `:1252`, `:1288`); browser verification is a prompt (`:1222`) | orchestrator_lead / frontend | **G-11**, **G-12**, **G-14**, **G-19**, **G-21** |
| NFRs with no mechanical guard (`N02`–`N04`, `N09`, `N16`, `N19`) | designed: token/JSON/output discipline, no-remote rule, recoverability attestation and office dispatch are rules in `AGENTS.md` with no code | DevOps-SRE (`N16`); orchestrator_lead (rest) | **G-13**, **G-21** |

## 3. Invariants, gates and capacity

### 3.1 Invariants (P1–P9)

| rule | enforcement / approver |
|---|---|
| P1 no active sprint before planning | `agency.js:1773-1775` + `checkNoActiveSprintBeforePlanning` `project-pipeline.js:232-240`; edge `:280-281`; **system on createSprint** |
| P2 falsifiable checklist | `isFalsifiableCriterion` `project-pipeline.js:100-129`, `validateChecklist` `:138-154`, checked on the edge `:273-276`; **PO at triage** |
| P3 task done needs deliverable (code needs ref) | `agency.js:2032-2055`, lane `:2236-2254`; **executor at close** |
| P4 project done: criteria met + `metBy` done & in-project | `checkDoneGates` `project-pipeline.js:200-226`; edge `:323-324`; **PO/client `→ done`** |
| P5 a task lives in a sprint of its own project | `agency.js:1869`, `:2856`; **system on create/patch** |
| P6 metrics are project-scoped (default: the live project) | `agency.js:2624-2645`; route `server.js:GET /api/agency/metrics`; **system** |
| P7 verifier ≠ acceptor (no self-accept) | `wouldSelfAccept` `project-pipeline.js:181-185`, edge `:289-302`; task lane `agency.js:2219-2221`; **system on accept edge** |
| P8 acceptor = PO or client only (project lane) | `isAcceptorAuthorised` `project-pipeline.js:190-192`, roles `:57-58`; **system** |
| P9 cross-project sequencing | advisory only — `server.js:GET /api/agency/timeline`; no sequencing stored or checked — **no enforcement (G-02)** |

### 3.2 Gates

Two phase-keyed task gates: `GATES` `agency.js:111-122`.

- `design_approval`: before **Development** — approvers `ui_ux_designer`,
  `product_owner_product_manager` (`agency.js:112-116`). Blocks advance (`gate_pending`,
  `:2079-2086`) and acceptance (`:2226-2235`).
- `security_signoff`: before **Deployment** — approvers `network_and_security`,
  `security_operations_soc` (`agency.js:117-121`). **Closed**: F-01/F-02/F-03 are delivered
  (`docs/agency-decisions.md:103-104`) and the gate waits on a re-review
  (`docs/agency-decisions.md:79-83`). Approval itself checks scope, phase, gate id and
  approver role only (`agency.js:2394-2454`) — no recoverability attestation (G-13).

### 3.3 Capacity rules

- A role's `capacityHours` comes from the capability catalogue and is identical across sites
  (`agency.js:243-270`; copied into the roster `:290-318`, `:311`).
- Load = sum `estimateHours` of tasks owned in `ready/in_progress/review`, across projects
  (`agency.js:375`, `:1279-1284`, `:1318-1345`).
- An assignment where `load + estimate > capacity` is refused with `insufficient_capacity`;
  the task is blocked and an escalation raised (`agency.js:1948-1957`).
- Managers (`orch`, `hermes`) hold work but are never staffable (`agency.js:1195-1198`,
  `:1232-1240`); a non-matching or manager owner is rejected even when explicit
  (`:1939-1941`).
- Backlog dispatch staffs the oldest unowned task to an eligible role with free hours;
  unstaffable tasks stay in backlog (`agency.js:1984-2012`).
- Daily token cap 4,000,000 per role, adjustable at runtime, orchestrator exempt
  (`agency.js:171-186`, `:199`); exhausted → blocked + journal + escalation (`:1916-1931`).
- `capacity.js` is a **read model** for host resources, provider quota, the token plan and
  the model hierarchy (`capacity.js:18`, `:83-266`); it writes nothing and owns no
  role-capacity rule.

## 4. Risks, ambiguities and recommended next steps

- **Drift:** the decision log still calls the shipped six-stage pipeline "designed, not
  implemented" / "designed, not shipped" (`docs/agency-decisions.md:270-271`, `:432-434`,
  `:548`) and still cites `public/index.html:660` for a console write that is now
  `public/shift-layer.js:938-947` (`docs/agency-decisions.md:476`; the file is 121 lines).
  Treat code as truth (precedence D8.3). G-22.
- **Drift:** the route that writes a project's acceptance checklist —
  `POST /api/agency/project/:id/acceptance-criteria` — was in neither the SOP's §11A
  table nor the code's authority: it had no role check, and its default replaced the
  checklist. It is now listed in §11A and written only by the roles that may accept the
  project (`agency.js:1715-1745`); closed 2026-12-05 (G-23).
- **Advisory P9:** no sequencing is stored or checked; two contending projects can both
  advance (G-02). The owner should pick (a) binding or (b) amend P9.
- **Unenforced stage controls:** Planning/Delivery actor (G-20), Delivery exit (G-05),
  Triage metadata (G-06), Registration owner (G-07), budget overrun (G-14).
- **Verification/acceptance blur:** closed 2026-12-05 for the verifier: the verifier is the
  caller the office authenticated (`agency.js:1763-1850`) and the acceptor must differ from
  it and from every role that delivered the project (`project-pipeline.js:210-283`); what
  remains is that a verifier may still be the role that produced the delivery (SOP-3.9).
  Task-level acceptors exceed P8 (`agency.js:151-152` vs `project-pipeline.js:57-58`) — G-04.
- **Recoverability:** the code `ref` is now resolved for paths and qualified commits, but a
  bare office SHA is not (`deliverable-ref.js:271-272`); the browser check is a prompt, not a
  gate; uncommitted code can be closed — G-12, G-13, G-19, G-21.
- **State discipline:** `state/` is server-owned and must not be edited while it runs; all
  mutations through the API. Do not commit `state/` (`.gitignore:3`).
- **Multi-site safety:** a site profile missing an approver or a phase is refused at load
  (`agency.js:329-360`, D11.3); capability order is not a priority (D11.2, G-17).
- **Remaining decision surface:** answer the five open questions Q1–Q5 in
  `docs/agency-requirements.md` §8 through `POST /api/client/decision`; until then keep
  gaps as named report items, not work.

**Recommended next steps (in order):** (1) fix the doc-drift passages (G-22, one change
each, no code); (2) land one-line enforcement gaps that do not change policy — G-01
(project-scoped metrics route — now **closed**), G-09 (keep cancelled task), G-16
(sprint-close intent); (3) add structured `blockedCause` (G-15) so capacity blocks
self-heal per D2; (4) require a recoverability attestation on `security_signoff` (G-13) so
the closed gate cannot sign off unrecoverable code; (5) raise Q1–Q3 and Q5 to the owner as
scoped `POST /api/client/decision` items before implementing heavier guard machinery.

## 5. Open gaps — every requirement not fully shipped

| gap | requirement(s) | status | code that would have to change | accountable role |
|---|---|---|---|---|
| G-02 | P9 | designed | `project-pipeline.js:canTransition()` — store a sequencing decision and check it on `planning → delivering` | owner (Q1: binding or amend P9) |
| G-03 | FR-053, D7.2 split | closed 2026-12-05 | closed: `agency.js:verifyCriterion()` takes the verifier from the authenticated caller, and `project-pipeline.js:acceptanceRefusal()` refuses an acceptor that delivered the project or verified its criteria; what remains is SOP-3.9's own rule — a verifier that produced the delivery | Product Owner |
| G-04 | FR-020 vs FR-052 | partial | `agency.js:ACCEPTOR_ROLES` (`:151-152`) — narrow the task lane to P8's two roles, or record why it is wider | Product Owner |
| G-05 | Delivery exit | designed | `project-pipeline.js:canTransition()` — refuse `delivering → acceptance` while the active sprint holds open work | Orchestrator / PO |
| G-06 | FR-005 triage metadata | partial | `project-pipeline.js:canTransition()` — require `budgetHours`/`dueAt` on `triaged → planning` | Product Owner |
| G-07 | Registration owner | designed | `server.js:POST /api/agency/project` + `agency.js:createProject()` — require `client`/`orchestrator_lead` | Orchestrator |
| G-09 | FR-028 | partial | `agency.js:cancelTask()` (`:3026-3038`) — keep the record with status `cancelled` instead of filtering it out | orchestrator_lead |
| G-10 | FR-069 | designed | `agency.js:logActivity()` / `activity-journal.js` — name the authoritative source per window in the vocabulary contract | frontend / engine |
| G-11 | FR-N18 | partial | `agency.js:checkStatusTransition()` — require a browser-evidence attachment before the lane closes | frontend / QA |
| G-12 | FR-N15 | partial | `agency.js:updateTask()` — refuse a `code` deliverable while the office root is dirty | DevOps/SRE |
| G-13 | FR-N16 | designed | `agency.js:approveGate()` (`:2394-2454`) — require a `recoverable` attestation on the task | DevOps/SRE |
| G-14 | FR-N13, FR-035 | partial | `project-pipeline.js:projectProgress()` (`:362`) + `agency.js:assignTask()` — refuse an assignment that exceeds the project budget | Orchestrator (owner per D7.1) |
| G-15 | FR-061, D2 | designed | `agency.js:assignTask()`/`advanceTask()`/`setTaskStatus()` — add `blockedCause` and clear a capacity block on re-assign | Orchestrator |
| G-16 | FR-010, D4 | designed | `agency.js:createSprint()` (`:1783-1788`) + the sprint route — honour `closeIncumbent: true`, else `409 duplicate_active_sprint` | Orchestrator |
| G-17 | FR-025, D5 | partial | `agency.js:defaultRoleForPhase()` (`:1207-1212`) — make the fallback explicit per site instead of roster order | Orchestrator |
| G-18 | D9.2 | partial | `public/shift-layer.js:938-947` + `server.js` — give the console its own owner-action route | frontend |
| G-19 | FR-046, FR-N07, FR-N08 | partial | `deliverable-ref.js:resolveRef()` (`:267-287`) — resolve a bare office SHA with `git cat-file -e` in the office's own repository | DevOps/SRE |
| G-20 | Planning/Delivery actor | designed | `project-pipeline.js:canTransition()` (`:285-332`) — check the acting role on `planning → delivering` | Orchestrator |
| G-21 | FR-N09 | designed | a harness check that the configured remote is absent or unchanged after a tick | DevOps/SRE |
| G-22 | FR-077 (D8.2/D9 drift) | designed | `docs/agency-decisions.md:270-271`, `:432-434`, `:476`, `:548` — amend the passages and the stale citation; no code | orchestrator_lead |
| G-23 | FR-085, P2 | closed 2026-12-05 | closed: `agency.js:writeAcceptanceCriteria()` is the write path for the checklist — it requires the authenticated caller, refuses a role that may not accept the project (`acceptor_not_authorised`), and defaults to merge when the project already carries a verified criterion; the three checklist routes go through it (`server.js:3818`, `server.js:3856`, `server.js:3935`) | Product Owner |

## 6. Verification note (task `task_2qtv1m`, 2026-12-05)

Every `file:line` in §1–§5 was re-read against the tree on 2026-12-05: `agency.js`,
`project-pipeline.js`, `capacity.js`, `deliverable-ref.js`, `server.js`, `activity-journal.js`,
`briefing.js`, `office-paths.js`, `public/shift-layer.js`, `public/index.html`,
`.gitignore`, `docs/design-project-pipeline.md`, `docs/agency-requirements.md`,
`docs/agency-workflow-requirements.md`, `docs/agency-decisions.md`,
`docs/agency-data-model.md`, `tools/sop-consistency-check.js`,
`tools/deliverable_ref_check.js`. No code was changed.

**Corrections applied this pass** (status values and citations changed against the
2026-11-09 map):

1. **FR-046 / G-19: shipped-with-gap → partial.** The old map said the engine "checks only
   that the string is non-empty". False today: `deliverable-ref.js:267-287` resolves every
   ref — a path must exist, a qualified `repo:sha` is checked with `git cat-file -e`
   (`:208-225`). Only a bare office SHA is recorded, not resolved (`:271-272`), so the
   requirement is **partial**, not open.
2. **`security_signoff` gate status: "closed pending F-01/F-02/F-03" → "closed; fixes
   delivered, re-review outstanding"** (`docs/agency-decisions.md:103-104`).
3. **P5 and P6 added to §3.1.** The old map indexed seven invariants; the office has nine
   (`docs/agency-requirements.md` §5). P5 = sprint/project match (`agency.js:1869`),
   P6 = project-scoped metrics (`server.js:GET /api/agency/metrics`, closed G-01).
4. **Stage endpoints moved:** `server.js:3034-3195` → `server.js:POST
   /api/agency/project/:id/{triage,plan,deliver,verify,accept,ratify,cancel}` (lines
   3785-3924 as of 2026-12-05); the drive is `agency.js:transitionProject()` (`:1524-1582`),
   not `agency.js:1139-1191`.
5. **Timeline moved:** `server.js:2984-3032` → `server.js:GET /api/agency/timeline`
   (3721-3769 as of 2026-12-05).
6. **Task-lane citations moved:** entry `agency.js:1840-1848` → `:2278-2286`; exits
   `:1819-1839` → `:2257-2277`; table `:401-405` → `:428-432`; `completion_requires_advance`
   `:1769-1778` → `:2202-2211`.
7. **Vocabulary endpoint moved:** `agency.js:2730-2789` → `agency.js:3243-3302` (+ route
   `server.js:GET /api/agency/vocabulary`).
8. **Capacity citations moved:** load `agency.js:903-908` → `:1279-1284`; managers
   `:860-868` → `:1195-1198`/`:1232-1240`; over-capacity `:1526-1535` → `:1948-1957`;
   dispatch `:1562-1590` → `:1984-2012`; catalogue `:216-243` → `:243-270`.
9. **Project-creation citations moved:** `agency.js:1090-1114` → `:1475-1511`; triage
   `:1197-1207` → `:1588-1598`; migration `:599-616` → `:689-698`.
10. **Capacity framing corrected:** `capacity.js` owns the host/quota/token-plan read model,
    not the "who may take what" rule; that rule is `agency.js:agentEligibleForTask()` /
    `eligibleStaff()` (`:1232-1252`).

**Unchanged and re-confirmed:** G-01 (closed — `server.js:GET /api/agency/metrics` reads
`projectId` and 404s an unknown one), G-02, G-03, G-04, G-05, G-06, G-07, G-08, G-09, G-10,
G-11, G-12, G-13, G-14, G-15, G-16, G-17, G-18, G-20, G-21, G-22 — the code still behaves
as each gap says. G-22 still stands: `docs/agency-decisions.md:270-271`, `:432-434` and
`:548` call the pipeline "designed, not shipped", and `:476` still cites
`public/index.html:660` (the file is 121 lines) where the console's write path is
`public/shift-layer.js:938-947`.

**Open question this pass could not settle:** the map is a snapshot of a moving tree —
`server.js` shifted twice while it was being written. Re-read the `server.js` route names
(not their line numbers) before relying on any of its citations; `agency.js` and
`project-pipeline.js` were stable for the whole pass.

Verification commands (run by the office, not by the analyst):
- node tools/sop-consistency-check.js
- node tools/agency_rules_test.js
- node tools/agency_transition_test.js
- node tools/project_pipeline_test.js
