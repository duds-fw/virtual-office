# Runbook & SLA Monitoring (Service Desk)

Service Desk runbook for the Virtual Office engine. Evidence: `agency.js`, `server.js`,
`office-checks.js`, `service-drift.js`, `docs/agency-decisions.md` (D9).

## 1. Daily health checklist (endpoints)

Read-only; reads never write (F-17). Run in order each local day.

1. `GET /api/agency/health` — provider `{ ok, quotaExhausted, error? }`; `stuckSubagents` /
   `stuckCount`; `models` (router exhaustion/cooldown); `queue.pending` (parked ticks);
   `autonomy { enabled, stopped, lastTickAt, stepsToday, queuedStepsToday }`.
2. `GET /api/agency/metrics?projectId=<id>` — SLA fields (see §3). Unknown id →
   `404 project_not_found`; no id keeps the default active project (P6).
3. `GET /api/agency/workload` — `{ roster: [...] }`: loadHours, freeHours, utilization,
   tokenToday, tokenCapacity, tokenUtilization, tokenExhausted, tokenDay, tokenStale,
   status, activeTaskId, activeTaskTitle, sessionStatus.
4. `GET /api/agency/savings` — rtk + caveman token savings (`tokenSavings.collect`).
5. `GET /api/agency/checks` — last office check sweep: phase, checks, passed, failed, red[].
6. `GET /api/agency/standup` — read-only review of blockers. Record via
   `POST /api/agency/standup` only.

## 2. Service health checks

- Provider probe (`detectProviderHealth`): `ok: false` + `quotaExhausted: true` = quota
  refusal, not a crash; work queues and resumes. `error` = inspect probe session.
- Stuck subagents (`stuckSubagents`): orphaned child sessions whose parent failed or
  was interrupted. Recovery runs on the autonomy path (`recoverStuckAutopilot`,
  `reapStaleGoalRuns`); do not poll-reap.
- Model router (`router.status()`): exhaustion/cooldown per model key.
- Queue debt (`workQueue.pending()`): ticks parked because no provider could serve.
  A served tick pays the debt when the provider recovers. Run `tools/queue_check.js`.
- Autonomy: `enabled`, `stopped` (kill file), `lastTickAt`, `stepsToday`,
  `queuedStepsToday`; daily cap `maxStepsPerDay`, hourly cap `maxTicksPerHour`.
- Service drift (`service-drift.status()`): clean / moved / stale / unknown. `stale`
  = serving code changed since boot → restart needed (owner-approved).
- Office checks (`office-checks.status()`): sweep every 15 min (`SWEEP_INTERVAL_MS`),
  120 s per harness (`CHECK_TIMEOUT_MS`). A red check = fix the guarded code, never
  the check.

## 3. SLA threshold table (watch / action)

| Metric (source) | Watch | Action |
|---|---|---|
| `health.stuckCount` | > 0 | Record; autonomy recovers; raise decision only if scope/budget/risk changes |
| `health.queue.pending` | > 0 | Check `health.provider`; served tick pays debt; run `queue_check.js`; no restart |
| `health.provider.ok` | false | Quota: wait for reset, work queues. Error: inspect probe session. Notify owner if prolonged |
| `metrics.currentSprint.blockedTasks` | > 0 | See blocked-reason triage (§4.1) |
| `metrics.sla.compliance` | < 1 | Review overdue tasks; execution fix ours; date changes strategic |
| `metrics.defects.rate` | rising | Review defect tasks; execution fix ours |
| `metrics.utilization.overAllocated[]` | non-empty | Rebalance to free same-role agent |
| `metrics.tokens.exhausted[]` | non-empty | Confirm `tokenDay` == today; if `tokenStale` re-collect; role waits for next local day |
| `workload[].tokenExhausted` | true | Same as above (default 4,000,000 tokens/role/day; `orchestrator_lead` uncapped) |
| `service-drift.state` | stale | Commit + owner-approved restart; never restart unilaterally |
| `office-checks` red | any | Fix guarded code, never the check |

## 4. Routine operator steps

### 4.1 Blocked-task triage (blockedReason)
- `role token budget exhausted: <role> used X of Y` — daily cap hit; waits for next
  local day or fresh collection. Do not bypass; raise decision if more genuinely needed.
- `no capacity: <agent> has Nh free, needs Mh` — rebalance to a free same-role agent.
- `awaiting <gate label>` — gate wait (§5).

### 4.2 Daily routine
1. Run §1 checklist; record verdicts in the activity journal.
2. If `office-checks` red, fix the guarded code and re-run the sweep.
3. If `service-drift` stale, commit pending work and request owner-approved restart.
4. Rebalance over-allocated roles; review defect tasks.
5. Record daily savings (`GET /api/agency/savings`).

## 5. Escalation (strategic only)

`DECISION_POLICY.strategic`: scope/acceptance changes, sprint content/priority, budget
spend or moves, accepting a known defect/risk to hit a date, approaches with different
business outcomes, or anything changing what the client receives, when, or at what cost.

- Strategic: `POST /api/client/decision`; office delivers to owner channel; owner
  answers via `POST /api/client/decision/answer` or console.
- Operational status only: `POST /api/client/notify` with `{ "text": "..." }` (max
  4000 chars). Not a decision; must not be used for approval.
- Approvals: only an agent caller with `approve` scope may call
  `POST /api/agency/approve { taskId, gate }`. Service Desk does not approve.
  Escalation ladder: Product Owner (L1) → Orchestrator (L2) → Client (L3);
  `BLOCK_ESCALATION_MS` defaults to 24 h.
- Execution-level decisions are made here and recorded in the activity journal.

## 6. Rollback and restart

- Never restart OpenCode unilaterally: it aborts every running subagent and drops
  in-flight work. A stuck autopilot session is recoverable by interrupting, not
  restarting. A restart is only with owner awareness, recorded as an execution
  decision; notify owner before and after.
- Do not edit anything under `state/` while the server runs; the server owns it in
  memory. Use the API.
- Code changes committed locally before the task leaves `in_progress`; a `code`
  deliverable carries the commit SHA in `deliverable.ref`. Never push, open a PR,
  or tag without owner go-ahead.
- Recoverability outranks features: if a state file is corrupt, restore from the
  last known-good backup and let `migrateLegacyState()` repair it. `save()` returns
  false on failure; the API exposes `internal_error` (500), never a partial write.

## Re-verification 2026-12-12

Runbook re-checked against `office-checks.js`, `service-drift.js`, `server.js` health
and metrics routes, `agency.js` metrics(): no drift found.