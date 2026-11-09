# Agency Workflow & Requirements Map — Virtual Office

Owner: Business Enablement (`business_enablement`, roster id `be`) · Task: `task_lnyctp` · Re-verified against the code on 2026-11-09.

Purpose: map the office's current agency workflow (project stages, task phases) to
the code and documents that enforce it, and index the functional requirements,
invariants, gates and capacity rules with their status, owner and open gaps.
Status vocabulary: **shipped** = code enforces it today; **partial** = code does
part of it; **designed** = specified but not enforced. "Owner role" is the
accountable RACI role (`docs/design-project-pipeline.md` §2), not the
implementing engineer; implementation is by `software_engineer` unless noted.

## 1. Current agency workflow stages and lifecycle

### 1.1 Project pipeline (six stages, plus `cancelled`)

Legal transitions: `project-pipeline.js:37-45` (`registered → triaged → planning →
delivering → acceptance → done`, `cancelled` from any live stage). Migration
repairs legacy `active` to `delivering`: `project-pipeline.js:385-419`,
`agency.js:599-616`.

| stage | entry → exit | accountable (RACI) | code guard |
|---|---|---|---|
| Registration | ask exists → `registered` | owner | `createProject` writes `registered` (`agency.js:1090-1114`) |
| Triage | `registered → triaged` | Product Owner | `setAcceptanceCriteria`; falsifiable checklist (`agency.js:1197-1207`, `project-pipeline.js:138-154`) |
| Planning | `triaged → planning` | PO + Orchestrator | P2 checklist + P1 no active sprint (`project-pipeline.js:273-281`) |
| Delivery | `planning → delivering → acceptance` | phase-matched roles | task gates + P3 only (`agency.js:1646-1653`, `1611-1633`); **no stage gate** |
| Acceptance | `delivering → acceptance → done` | PO (QA verifies) | P8 acceptor role + P7 no self-acceptance (`project-pipeline.js:285-302`) |
| Done | accepted → closed | Orchestrator | P4: all criteria met, `metBy` tasks done & in-project (`project-pipeline.js:200-226`, `323-324`) |

Stage endpoints: `POST /api/agency/project/:id/{triage, plan, deliver, verify,
accept, ratify, cancel}` drive the machine (`server.js:3034-3195`,
`agency.js:1139-1191`). Registration, Triage, Planning and Delivery are enforced
as preconditions only; the RACI actor is actually checked only on the acceptance,
done and request-changes edges (`project-pipeline.js:285-332`) — gap **G-20**.

### 1.2 Task phases and closure

Seven task phases (`Planning … Operations`): `agency.js:85`; phase→role table
`PHASE_ROLE` `agency.js:97-105`; eligibility `agency.js:815-817`. Closure happens
two ways: `advanceTask` reaching the last phase with a deliverable
(`agency.js:1602-1664`, `1610-1643`) or a non-executor acceptor closing a task
in `review` (`agency.js:1769-1838`); a plain status write to `done` is refused
with `completion_requires_advance` (`agency.js:1769-1778`). `review` is the only
lane entry (`in_progress → review`, `agency.js:1840-1848`) with exits `done` or
`in_progress` (`agency.js:401-405`, `1819-1839`).

## 2. Requirements table

Source requirements are `docs/agency-requirements.md` (FR-001 … FR-084, FR-N01 …
FR-N19). Rows group them by workflow area.

| area (FRs) | status / where | owner role | gap |
|---|---|---|---|
| Board & state (`001`–`005`, `084`) | shipped: atomic rename `agency.js:713-739`; merge-on-write `:682-711`; migration `:599-616` | orchestrator_lead (custodian) | data-model disagreements in `agency-data-model.md` §6 |
| Sprints (`008`–`013`) | shipped: P1 no sprint before planning `agency.js:1382-1384`; close-and-roll `:1387-1392`; scope check `:1445-1450` | PO + Orchestrator | **G-16** no `409 duplicate_active_sprint` intent |
| Task status lane (`014`–`029`) | shipped: vocabulary `agency.js:375`, validation `:804-806`, advance `:1602-1664`, cancellation `:2517-2519` | software_engineer / QA | **G-09** cancel deletes record; **G-04** acceptor lists differ |
| Capacity (`030`–`037`) | shipped: load over `ready/in_progress/review` `agency.js:903-908`, over-capacity refusal `:1526-1535`, oldest-first dispatch `:1562-1590`, managers non-staffable `:860-868` | orchestrator_lead (staffing) | **G-17** catalogue-order fallback; budget not consulted — **G-14** |
| Gates (`038`–`044`) | shipped: `GATES` `agency.js:108-119`, approval checks `:1942-1984`, blocked advance `:1646-1653`, acceptance block `:1793-1802` | UX / PO (`design`); NetSec / SOC (`security`) | **security_signoff closed** (F-01–F-03); **G-13** no recoverability check |
| Deliverables & acceptance (`045`–`059`) | shipped: code deliverable needs `ref` `agency.js:1626-1633`, `2407-2417`; stage endpoints `server.js:3034-3195`; acceptance checks P7/P8 `project-pipeline.js:285-302` | Product Owner / client | **G-03** verify vs accept same role; **G-05** no delivery exit; **G-19** `ref` not resolved |
| Token budgets & escalation (`060`–`065`) | shipped: per-role cap default 4,000,000 `agency.js:168-186`, exhausted handling `:1495-1509`, escalation level formula `:2013-2019`, one-open-escalation `:2049-2091` | orchestrator_lead (monitoring) | **G-15** no structured `blockedCause` |
| Journal & console (`066`–`082`) | shipped: append-only journal `activity-journal.js:22,56-70`, vocabulary endpoint `agency.js:2730-2789`, timeline `server.js:2984-3032` | frontend / engine | **G-10** board vs journal authority; **G-18** console writes on task route |
| Quantitative / client channels (`N01`–`N19`) | partial: digest overrun `briefing.js:265-301`; `ref` non-empty only; browser verification is prompt, not gate | SE / DevOps-SRE | **G-11**, **G-12**, **G-14**, **G-21** |

## 3. Invariants, gates and capacity

### 3.1 Invariants (P1–P9)

| rule | enforcement / approver |
|---|---|
| P1 no active sprint before planning | `agency.js:1382-1384` + `checkNoActiveSprintBeforePlanning` `project-pipeline.js:232-240`; **system on createSprint** |
| P2 falsifiable checklist | `isFalsifiableCriterion` `project-pipeline.js:100-129`, `validateChecklist` `:138-154`, checked on the edge `:273-276`; **PO at triage** |
| P3 task done needs deliverable (code digest) | `agency.js:1616-1623`, `1803-1813`; **executor at close** |
| P4 project done: criteria met + `metBy` done | `checkDoneGates` `project-pipeline.js:200-226`; **PO/client `→ done`** |
| P7 verifier ≠ acceptor (no self-accept) | `wouldSelfAccept` `project-pipeline.js:181-185`; **system on accept edge** |
| P8 acceptor = PO or client only | `isAcceptorAuthorised` `project-pipeline.js:190-192`, `57-58`; **system** |
| P9 cross-project sequencing | advisory only — `GET timeline` `server.js:2984-3032`; **no enforcement (G-02)** |

### 3.2 Gates

Two phase-keyed task gates: `GATES` `agency.js:108-119`.

- `design_approval`: before **Development** — approvers `ui_ux_designer`, `product_owner_product_manager`
  (`agency.js:109-113`). Blocks advance `gate_pending` and acceptance `agency.js:1646-1653`, `1793-1802`.
- `security_signoff`: before **Deployment** — approvers `network_and_security`, `security_operations_soc`
  (`agency.js:114-118`). **Closed** pending F-01/F-02/F-03 fixes and re-review
  (`agency-decisions.md:78-82`).

### 3.3 Capacity rules

- A role's `capacityHours` comes from the capability catalogue and is identical
  across sites (`agency.js:216-243`, `278-289`; `office-paths.js` not relevant).
- Load = sum `estimateHours` of tasks owned in `ready/in_progress/review`,
  logged across projects (`agency.js:348`, `903-908`).
- An assignment where `load + estimate > capacity` is refused with
  `insufficient_capacity`, the task is blocked and escalated (`agency.js:1526-1535`).
- Managers (`orch`, `hermes`) hold work but are never staffable (`agency.js:860-868`,
  `1515-1519`); a non-matching or manager owner is rejected even when explicit.
- Backlog dispatch staffs the oldest unowned task to an eligible role with free
  hours; unstaffable tasks stay in backlog (`agency.js:1562-1590`).
- Daily token cap 4,000,000 per role, adjustable at runtime, orchestrator exempt
  (`agency.js:168-186`); exhausted → blocked + journal + escalation
  (`agency.js:1495-1509`).

## 4. Risks, ambiguities and recommended next steps

- **Drift:** `agency-decisions.md` still describes the six-stage pipeline as
  "designed, not shipped" and cites `public/index.html:660` for a console write
  that is now `public/shift-layer.js:938-947` (G-22). Treat code as truth
  (precedence D8.3).
- **Advisory P9:** no sequencing is stored or checked; two contending projects
  can both advance (G-02). Owner should pick (a) binding or (b) amend P9.
- **Unenforced stage controls:** Planning/Delivery actor (G-20), Delivery exit
  (G-05), Triage metadata (G-06), Registration owner (G-07), budget overrun
  (G-14), Delivery while sprint open (G-05).
- **Verification/acceptance blur:** one role can verify and accept the same
  criterion; task-level acceptors exceed P8 (G-03, G-04).
- **Recoverability:** code `ref` is only a non-empty string; browser check is a
  prompt, not a gate; uncommitted code can be closed (G-12, G-13, G-19, G-21).
- **State discipline:** `state/` is server-owned and must not be edited while it
  runs; all mutations through the API. Do not commit `state/` (`.gitignore:3`).
- **Multi-site safety:** a site profile missing an approver or a phase is
  refused at load (`agency.js:302-333`, D11.3); capability order is not a priority
  (D11.2).
- **Remaining decision surface:** answer the five open questions Q1–Q5 in
  `agency-requirements.md` §8 through `POST /api/client/decision`; until then keep
  gaps as named report items, not work.

**Recommended next steps (in order):** (1) fix the doc-drift passages (G-22, one
change each, no code); (2) land one-line enforcement gaps that do not change policy —
G-01 (project-scoped metrics route), G-09 (keep cancelled task), G-16 (sprint-close
intent); (3) add structured `blockedCause` (G-15) so capacity blocks self-heal per
D2; (4) require a recoverability attestation on `security_signoff` (G-13) so the
closed gate cannot sign off unrecoverable code; (5) raise Q1–Q3 and Q5 to the
owner as scoped `POST /api/client/decision` items before implementing heavier
guard machinery.

## Verification note (task `task_lnyctp`)

Re-verified this map against the current code on 2026-11-09: legal project transitions
(`project-pipeline.js:37-45`), the P1–P9 guards, `GATES` (`agency.js:108-119`),
phase→role table (`agency.js:97-105`), capacity/load rules (`agency.js:348`, `860-868`,
`903-908`, `1526-1535`, `1562-1590`) and stage endpoints (`server.js:3034-3195`)
match the source. Corrections applied this pass:
- §3.1's P2 row cited `validateChecklist` at `project-pipeline.js:100-129`; that
  range is `isFalsifiableCriterion` — `validateChecklist` is `138-154`. The row now
  names both and the edge check `273-276`.
- §3.3's capacity bullet cited `agency.js:216-233`; the capability catalogue runs
  to `243`.
- §4's decision surface said "the six open questions Q1–Q5"; `agency-requirements.md`
  §8 holds five (Q1–Q5).
- Header task id set to `task_lnyctp` (the board was re-seeded 2026-11-09).

Unchanged and re-confirmed: G-22 still stands — `agency-decisions.md:431` and `:541`
still call the pipeline "designed, not shipped", and `:475` still cites
`public/index.html:660` (the file is 121 lines) where the console's write path is
`public/shift-layer.js:938-947`. No code changes made.

Verification commands (run by the office, not by the analyst):
- node tools/agency_rules_test.js
- node tools/agency_transition_test.js
- node tools/project_pipeline_test.js
