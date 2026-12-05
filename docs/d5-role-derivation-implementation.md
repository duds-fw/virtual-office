# D5 — Phase→role table: implementation record
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

**Decision:** `docs/agency-decisions.md` §D5 (ratified 2026-10-25).
**Status:** implemented in `agency.js`, committed as `ecfd893`.
**Owner:** Orchestrator (office's own service defect — a D5 defect in the
office's running service, routed to the owning role and driven to a verified
fix, not filed as a board task).

## The defect

`createTask` derived a task's default role from roster **order**:
`ROSTER.find(a => a.phases.includes(phase))`. The first roster entry,
`orchestrator_lead`, carries all seven phases, so it always won. A task
created without an explicit `role` therefore got `orchestrator_lead` — a
manager, whose roster entry has `subagent: null`. The staffing rule
(`agentEligibleForTask`) requires a subagent, so such a task could never be
assigned: `no_eligible_agent`, permanently.

`advanceTask` filtered managers correctly, so the bug only bit on creation —
which is why both board anomalies on the tick board carried
`role: orchestrator_lead` and no owner.

## What changed

| Piece | Location | Behaviour |
|---|---|---|
| `PHASE_ROLE` | `agency.js:97` | The D5 table: Planning→`product_owner_product_manager`, Analysis→`business_enablement`, Design→`ui_ux_designer`, Development→`software_engineer`, Review→`quality_assurance`, Deployment→`devops_sre`, Operations→`it_support_service_desk` |
| `roleStaffable(matrixRole)` | `agency.js:823` | A role the office can staff: on the roster, not a manager, with a subagent |
| `defaultRoleForPhase(phase)` | `agency.js:835` | The table entry when it is staffable and phase-eligible; otherwise the first staffed role that works the phase; never a manager |
| `roleForPhase(phase, currentRole)` | `agency.js:850` | Keeps the current role while it is staffable and eligible for the phase; re-derives only otherwise (D5 rule: preserve the current role) |
| `createTask` | `agency.js:1443` | Default role now `defaultRoleForPhase(phase)` instead of roster order |
| `advanceTask` | `agency.js:1656` | Re-derivation uses `roleForPhase(nextPhase, t.role)` — the roster-order search is gone |
| `updateTask` | `agency.js:2496` | A phase change re-derives the role the same way; **any** role change (explicit or derived) clears `ownerId` and returns the task to `backlog` so the dispatcher re-staffs it |
| `migrateRoleDerivation(d)` | `agency.js:572` | One-shot repair of stored tasks whose role no agent can hold; skips `done`/`cancelled`; releases an owner that no longer qualifies. Called from `migrateLegacyState` (`agency.js:599`) |

`ROSTER[].phases[]` is now **eligibility**, not ordering — the decision text
in §D5.

## Verification

New harness `tools/phase_role_test.js` (57 assertions) runs against a scratch
state dir (`/tmp/agency-phase-role-test`) so it never touches live office
state. `tools/test-state.js` gained `useStateDir()` — the only module allowed
to read `AGENCY_STATE_DIR`, as `tools/office_paths_test.js` enforces.

```
$ node tools/phase_role_test.js
--- the phase→role table (D5) ---
  PASS  table names a role for Planning
  PASS  the default role for Planning is the table's role
  PASS  the default role for Planning is staffable
  PASS  table names a role for Analysis
  PASS  the default role for Analysis is the table's role
  PASS  the default role for Analysis is staffable
  PASS  table names a role for Design
  PASS  the default role for Design is the table's role
  PASS  the default role for Design is staffable
  PASS  table names a role for Development
  PASS  the default role for Development is the table's role
  PASS  the default role for Development is staffable
  PASS  table names a role for Review
  PASS  the default role for Review is the table's role
  PASS  the default role for Review is staffable
  PASS  table names a role for Deployment
  PASS  the default role for Deployment is the table's role
  PASS  the default role for Deployment is staffable
  PASS  table names a role for Operations
  PASS  the default role for Operations is the table's role
  PASS  the default role for Operations is staffable
--- a manager role is never the default ---
  PASS  Planning does not default to a manager
  PASS  Planning does not default to a role without a subagent
  PASS  Analysis does not default to a manager
  PASS  Analysis does not default to a role without a subagent
  PASS  Design does not default to a manager
  PASS  Design does not default to a role without a subagent
  PASS  Development does not default to a manager
  PASS  Development does not default to a role without a subagent
  PASS  Review does not default to a manager
  PASS  Review does not default to a role without a subagent
  PASS  Deployment does not default to a manager
  PASS  Deployment does not default to a role without a subagent
  PASS  Operations does not default to a manager
  PASS  Operations does not default to a role without a subagent
  PASS  a manager role is not staffable
  PASS  the dispatcher role is not staffable either
--- a task created without a role ---
  PASS  a task without a role gets the table role
  PASS  a development task without a role is staffable
--- the role survives a phase change it can serve ---
  PASS  the design task carries the database engineer
  PASS  the design gate is signed
  PASS  the task advances to Development
  PASS  the database engineer keeps the task
--- a role that cannot serve the phase is re-derived ---
  PASS  the task advances to Design
  PASS  the role is re-derived from the table
--- a phase change re-derives the role and releases the owner ---
  PASS  the designer is assigned
  PASS  the design gate is signed
  PASS  the phase change is accepted
  PASS  the role is re-derived for the new phase
  PASS  the owner is released
  PASS  the task returns to the backlog
  PASS  the dispatcher staffs the re-derived task
--- migration repairs the roles the old derivation wrote ---
  PASS  a task carrying a manager role is re-derived
  PASS  the owner that cannot carry the new role is released
  PASS  the task returns to the backlog
  PASS  closed work keeps the role it was delivered under
  PASS  a correctly attributed task is left alone

57 passed, 0 failed
```

The rest of the suites, run against the same tree:

```
$ node tools/sop-consistency-check.js   -> 307 passed, 0 failed
$ node tools/agency_rules_test.js       ->  88 passed, 0 failed
$ node tools/agency_transition_test.js  ->  65 passed, 0 failed
$ node tools/project_pipeline_test.js   ->  99 passed, 0 failed
$ node tools/office_paths_test.js       ->  17 passed, 0 failed
$ node tools/queue_check.js             ->  10 passed, 0 failed
$ node tools/bridge_test.js             ->  44 passed, 0 failed
```

`tools/activity_journal_test.js` was deliberately **not** run: it wipes the
tick board's state.

## Documentation corrections

The change made two documents false; both are corrected here.

- `docs/project-task-engine.md` §4 — the phase-advance paragraph now states
  that re-derivation goes through `roleForPhase`, not a roster search.
- `docs/project-task-engine.md` §9 item 5 — the known limit "default role
  derivation can select a manager" is replaced by the table's behaviour.
- `docs/agency-data-model.md` §3 — the same re-derivation sentence.
- `docs/agency-data-model.md` §6 item 9 — the "Planning role derivation" gap
  is recorded as resolved by D5, with the migration.
- `docs/agency-requirements.md` G-17 already describes `PHASE_ROLE`.

## Not done, and why

- **The office service was not restarted.** Restarting aborts every running
  subagent and drops in-flight commands, so the fix lands in code and takes
  effect at the next service start. Until then the two anomaly tasks on the
  tick board (`task_pu7twp` in `backlog`, `task_29ow1o` in `blocked`) still
  carry `role: orchestrator_lead`; the migration re-derives them at the next
  start.
- **`task_29ow1o` is not a D5 defect.** It is `blocked` with
  `blockedReason: "waiting for something"`, no gate and no owner — a stub
  reason, not a defect. Nothing to approve; it needs the owning role to give
  it a real reason or cancel it.
- **Nothing was pushed, tagged or opened as a PR** — those are the owner's
  calls.
