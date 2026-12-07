# Agency workflow & requirements map (task_sxshwx)
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

> Source of truth: `agency.js`, `project-pipeline.js`, `docs/design-project-pipeline.md`, `docs/sop-virtual-office.md`, `docs/agency-decisions.md`. This is a concise map (workflow, roles/gates, key requirements/invariants), not the full code/spec.

## Workflow (two lifecycles)
- **Project pipeline (6 stages, `project-pipeline.js`)**: `registered → triaged → planning → delivering → acceptance → done` (terminal: `done`/`cancelled`; `cancelled` reachable from any live stage). `active` is a derived alias for `planning|delivering` (never stored). Edges enforced by `canTransition`/stage endpoints; design RACI assigns an accountable role per stage, but code currently checks acting roles only on acceptance/done/request-changes edges (see gaps in `docs/agency-data-model.md` §6, `docs/agency-requirements.md`).
- **Task phases (7, `agency.js` PHASES)**: `Planning → Analysis → Design → Development → Review → Deployment → Operations`. A task advances one phase at a time via `advanceTask` (or closes in Review via acceptance lane). Phase→role expectation is `PHASE_ROLE` (`agency.js`); `roleForPhase` preserves an eligible current role, else re-derives; load repairs legacy bad roles (`migrateRoleDerivation`).

## Roles & gates (authoritative excerpts)
- **Roster/capabilities**: `ROSTER` built from `CAPABILITIES` + site profile; managers (`orchestrator_lead`, `hermes_dispatcher`) carry all phases in capability but are **not staffable** for task ownership (`agency.js`). Default tech roster is the 17 listed in `CAPABILITIES` (e.g. `po` Product Owner, `be` Biz Enablement, `da` Data Analyst, `ux` UI/UX, `se` Software Eng, `de` DB Eng, `aie` AI Eng, `qa` QA, `ns` NetSec, `soc` SOC, `dso` DevOps/SRE, `ce` Cloud, `iti` IT Infra, `dba` DBA, `sd` Service Desk). Eligibility: matrix role match + phase in `agent.phases` + not manager + has subagent (`agentEligibleForTask`).
- **Task acceptance (engine)**: `ACCEPTOR_ROLES` include `client`, `orchestrator_lead`, `product_owner_product_manager` (`agency.js`); `review → done` requires an acceptor not the executor; `review → in_progress` is changes-requested (defect markers). Plain `done` from non-review is refused (`completion_requires_advance`).
- **Project acceptance (pipeline)**: only `product_owner_product_manager` or `client` may accept (P8). Acceptor must differ from delivery roles, from roles behind `metBy`, and from roles that verified criteria (P7/self-acceptance rules enforced in `project-pipeline`/`agency` acceptance paths). Ratify endpoint allows only `client`.
- **Gates (`GATES`)**:
  - `design_approval` (entering/guarding context around Development): approvers `ui_ux_designer`, `product_owner_product_manager` (`agency.js`).
  - `security_signoff` (entering Deployment): approvers `network_and_security`, `security_operations_soc` (`agency.js`). Unsigned required gate → task blocked `awaiting <label>`, advance/accept blocked (`gate_pending` / acceptance guard). Approval records role, agent, timestamp.

## Key requirements / invariants (must-hold)
From `project-pipeline.js` + `design-project-pipeline.md` (+ code guards):
- **P1/P1b**: No active sprint before a project is plannable in the enforced sense; a sprint belongs to one project; when a project ends (`done`/`cancelled`) active sprints are closed (engine behavior in `agency.js`/pipeline checks).
- **P2**: Leaving `triaged → planning` requires a non-empty acceptance checklist with every `text` non-empty and falsifiable (validated by `project-pipeline.validateChecklist`; `verifyCriterion` later requires evidence to mark a criterion met).
- **P3**: A task reaches `done` only if `deliverable.summary` is set (engine enforces); a `code` deliverable must carry a commit SHA in `ref` (`missing_deliverable_ref`), and any other `ref` must resolve to an existing file (or qualified repo path/commit) per `deliverable-ref` rules.
- **P4**: Project reaches `done` only if every criterion `met === true`, each has ≥1 `metBy`, and every referenced task is `done` in that project (`checkDoneGates`).
- **P5**: Task `projectId` matches its sprint’s `projectId` (enforced on create/assign).
- **P6**: Metrics are project-scoped (`metrics(projectId)`); the HTTP route passes `projectId` and refuses an unknown project with 404 (G-01 closed). A request with no `projectId` keeps the default active project.
- **P7**: Acceptor/decider must not be the same role as those who performed delivery/evidence/verification in the acceptance path (enforced in pipeline/acceptance logic).
- **P8**: Only PO or client may accept a project.
- **P9**: Orchestrator owns cross-project delivery timeline/sequencing; `GET /api/agency/timeline` is advisory/read model today (gap noted in `docs/agency-requirements.md` G-02).

## Lifecycle highlights (enforced behavior)
- **Projects**: created via `createProject` → `registered` (needs name+goal over HTTP). Stage moves via `POST /api/agency/project/:id/{triage,plan,deliver,verify,accept,ratify,cancel}` (`server.js`). Accept requires authorized role; ratify requires `client`; request-changes moves `acceptance → planning` and clears verdict fields.
- **Tasks**: `createTask` validates phase/role/estimate, sets sprint default to project active sprint (or null), points = `round(hours/4)` (min 1). Status transitions enforced by `setTaskStatus`/transition rules; `blockedReason` set/cleared accordingly; attachments limited (kind/size rules). Review lane: submit to `review`, acceptor leaves to `done` or back to `in_progress` (changes requested). Capacity: assignment refused if over capacity (`insufficient_capacity`) or role token budget exhausted (`role_token_budget_exhausted`); escalations raised when blocked.
- **Persistence**: `state/agency.json` via atomic tmp+rename with merge-on-concurrent-change; legacy project `active` migrated to `delivering` on load.

## Escalation & tokens (key)
- Escalation path: L1 Product Owner (`product_owner_product_manager`), L2 Orchestrator (`orchestrator_lead`), L3 Client (`client`) (`agency.js ESCALATION_PATH`); level derived from blocked time (default 24h steps).
- Daily token cap per role (default 4M, configurable), orchestrator lead uncapped; exhausted assignment blocks task and raises escalation (`agency.js`). 

## References (quick)
- `agency.js` (ROSTER, PHASES, GATES, STATUS_TRANSITIONS, pipeline wiring), `project-pipeline.js` (stages, P1–P9 guards), `docs/design-project-pipeline.md`, `docs/sop-virtual-office.md`, `docs/agency-decisions.md`, `docs/agency-data-model.md`, `docs/agency-requirements.md`.