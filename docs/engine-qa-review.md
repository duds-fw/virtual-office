# Project / Sprint / Task Engine — Review-Phase QA Verification

## Scope

This review verifies the implementation specification in
`docs/project-sprint-task-engine.md` against the live engine in `agency.js`
and the pure stage machine in `project-pipeline.js`. No production code or
other documentation was changed; the review treats the spec as the contract to
be checked and records only findings and their resolution.

## Verification focus

- Module boundaries (§1) and the refuse-don't-repair model: broker
  functions return `{ ok, reason, … }` and mutate state only after all
  preconditions pass.
- Persistence envelope, migration and atomic save path (§2), including the
  rollback-on-failure behaviour of `resolveEscalation`.
- Invariants B1–B9 and the relevant P subset (§4), with enforcement sites
  cross-checked against `createTask`, `createSprint`, `assignTask`,
  `advanceTask`, `setTaskStatus`, `updateTask`, `approveGate` and
  `transitionProject`.
- Capacity arithmetic (§6): `loadFor`, `freeHours`, committed-hours rule,
  auto-staffing and role token budget.
- Gate handling (§7): gated phases, approver roles and storage fields.
- Reason-code enumeration (§8) for task, sprint, assignment, movement, status,
  gate and escalation paths.
- Scripts referenced in §9 (`tools/agency_transition_test.js`,
  `tools/agency_rules_test.js`, `tools/project_pipeline_test.js`) as the
  execution recipe; the suites were not executed in this review session.

## Findings (all minor, closed)

1. **Role re-derivation is correctly recorded as an open deviation.** §4/B7
   and §5 state that `advanceTask` does not preserve the previous role but
   re-derives it to the first eligible non-manager roster entry with a
   subagent. `agency.js` confirms `t.role = (ROSTER.find(...))...` on phase
   advance, so D5 stays correctly tracked rather than claimed as closed.
2. **Capacity breach path matches the specification.** On
   `committed + estimate > capacity`, `assignTask` sets the task to
   `blocked`, retains `ownerId`, records an escalation and returns
   `insufficient_capacity`, exactly as §5 and §6 describe; the
   `role_token_budget_exhausted` lever is also applied before the capacity
   check.
3. **Creation defaults match the contract.** `createProject` coerces
   `budgetHours` to `480` and `client` to `'internal'`; `createSprint`
   defaults the project to the first known project, the name to `Sprint N`
   and the length to 14 days; `createTask` coerces unknown phases to
   `Planning` and backfills the project's active sprint. No discrepancies
   found.
4. **Save-model rollback is implemented as documented.** `resolveEscalation`
   retries the side effects in memory only when `save()` fails and restores
   the prior `resolvedAt`/`resolution`, matching §2's atomic-refund
   requirement.
5. **No reason-code gaps.** Every code returned by `createTask`,
   `assignTask`, `advanceTask`, `setTaskStatus`, `approveGate`,
   `updateTask` and `resolveEscalation` is present in §8, including the
   `phase_change_requires_advance` and `completion_requires_advance` guards.

## Verdict

**accepted** — the implementation specification in
`project-sprint-task-engine.md` (vv0 scope) faithfully documents the engine
contract enforced by `agency.js` and `project-pipeline.js`. No remaining
blocking issues were found; the only deviations are the deliberately tracked
open items (D5 role derivation, partial B5 capacity defects), which remain
explicitly marked in the spec and do not block acceptance. Recommended test
execution remains the focused recipe in §9 of the specification.