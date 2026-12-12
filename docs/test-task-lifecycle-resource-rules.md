# Test task lifecycle & resource rules — review (QA)

## Scope

Review of the two regression suites that exercise the office's task lifecycle
and resource/capacity rules:

- `tools/agency_rules_test.js` — agency rules: approval gates, resource
  management, escalation ladder, per-role token budget, domain input
  validation, estimate bounds, capacity refusal, owner release.
- `tools/agency_transition_test.js` — project pipeline invariants P1-P9 and
  D3 (review lane), plus task-level transitions, phase walk, cancellation.

Both run against an isolated state dir (`test-state.prepareState`) and never
touch live office data. Each suite exits non-zero on any failure.

## Lifecycle transitions covered

- Status vocabulary is closed (`invalid_status`); unknown status leaves task
  untouched (`agency_rules_test.js` §"domain input validation").
- `done` requires the phase gate + deliverable (`completion_requires_advance`,
  `missing_deliverable`); advance is the only completion path (P3,
  `agency_transition_test.js` §"P3", §"D3").
- Review lane: one way in (from `in_progress`), two ways out (`done`/`in_progress`);
  only the acceptor leaves it; executor may not accept own work (D3).
- Phase walk advances exactly one phase at a time; phase jump refused
  (`phase_change_requires_advance`); gates block (`gate_pending`).
- Gate approvals: wrong role refused (`role_not_approver`), correct role
  approves, design/security sign-off required for next phase.
- Task cancellation: not-started work cancelled; in-progress/review refused
  (`task_in_progress`); blocked task clears its escalation.
- Project stage order enforced (P9): no skipping, no sequencing-flag bypass.
- Deliverable rules: missing/blank summary refused; code deliverable needs
  ref (commit SHA) that resolves.

## Invalid transitions covered

- Illegal project transitions (`illegal_project_transition`): registered
  project with active sprint cannot advance; sprint cannot open for
  un-plannable project (P1).
- No acceptance criteria / non-falsifiable criterion blocks triaged→planning
  (P2, `criterion_not_falsifiable`, `no_acceptance_criteria`).
- Project done requires every criterion met and cited tasks done (P4);
  self-acceptance forbidden (P7); only PO/client accept (P8).
- Sprint project mismatch on task create/move (`sprint_project_mismatch`);
  unknown project/role/phase-role mismatch (`unknown_project`, `invalid_role`,
  `role_not_eligible`).
- Owner eligibility: manager refused, wrong phase refused, role change
  clears ineligible owner (F-20).
- Cross-project task cannot join another project's sprint (P5).

## Resource / capacity rules covered

- Per-agent capacity: assignment refused when `committed + estimate > capacity`
  (`insufficient_capacity`), task blocked with reason naming agent and free
  hours; blocked task holds no committed hours.
- Boundary: task filling owner exactly staffed; next task refused with
  `freeHours === 0`; closed task frees hours.
- Estimate bounds F-12: 0.25–200h accepted at edges; out-of-range rejected
  on create and patch; points follow estimate.
- Estimate change vs owner ceiling: raise past ceiling refused and leaves
  estimate alone; raise that fits applied; lowering always succeeds; unowned
  task not blocked; task's own hours replaced not double-counted; refusal
  names owner + free hours.
- Per-role token budget: role at budget refused (`role_token_budget_exhausted`),
  task blocked with reason; other roles unaffected; workload/metrics expose
  token state.
- Dispatcher staffs backlog oldest-first to eligible agents with free hours;
  tasks with no capacity wait (`waiting`).
- Phase advance releases owner (hours freed, ownerId cleared).
- Role change hands task to unassigned pool.

## Evidence references

- `tools/agency_rules_test.js` lines 50-98 (gates, resource management),
  100-127 (escalation), 128-177 (token budget), 338-450 (domain validation,
  estimate bounds, owner eligibility, estimate-vs-ceiling), 525-722 (capacity
  refusal, owner-at-ceiling, closed-task frees hours), 723-786 (release,
  role mismatch, dispatcher, metrics).
- `tools/agency_transition_test.js` lines 136-211 (P1 sprint rules),
  213-240 (P2), 242-286 (P3), 288-441 (D3 review lane), 443-552 (P4),
  554-573 (P5), 575-605 (P6), 607-664 (P7/P8), 666-690 (P9),
  737-842 (phase walk, cancellation).

## Gaps / risks

- Suites depend on roster shape (e.g. `software_engineer` 40h, `sd` 24h);
  a site with different roster staffing could shift numeric expectations.
- Token-budget section mutates global daily usage and restores to `{}`; a
  crash mid-suite could leave polluted state (mitigated by isolated dir).
- `fs.writeFileSync` monkeypatch in escalation test is global; if agency.js
  saved via another path the assertion could be brittle.
- No direct test of concurrent/parallel task operations or race conditions.
- No coverage of HTTP layer / auth scoping beyond in-process agency.js calls.
- Cancellation of done tasks and re-assignment after cancellation not
  explicitly exercised.

## Verdict

Pass. Both suites assert the lifecycle, invalid-transition, and
resource/capacity rules described above and are written to exit non-zero on
any failure; no failing assertions were observed in the reviewed code paths.
Risk is limited to roster-dependent numeric fixtures and in-process-only
coverage.