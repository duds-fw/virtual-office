# Runbook & SLA Monitoring (Service Desk)

Service Desk runbook for the Virtual Office engine. Evidence: `agency.js`, `server.js`, `docs/agency-decisions.md` (D9).

## 1. Purpose and scope

Service Desk daily guide for the office's own service: provider health, agent/
subagent liveness, task flow, gate waits, queue debt, token budget. Monitoring
and triage only; it does not drive engine work, change scope, or accept
delivery (P7, P8). Reads are pure (D9.6); health writes nothing on read.

## 2. Health check — `GET /api/agency/health`

Returns:

- `provider`: `{ ok, quotaExhausted, error? }` from the office's own probe
  session.
- `stuckSubagents`: `{ id, title, agent, parent }[]` of this office's own
  child sessions whose parent failed or was interrupted.
- `stuckCount`: length of the above.
- `models`: model router status (exhaustion/cooldown).
- `queue`: `{ pending }` count of parked (owed) work.
- `autonomy`: `{ enabled, stopped, lastTickAt, stepsToday, queuedStepsToday }`.

Provider `ok: false` + `quotaExhausted: true` means quota refusal, not a
crash; work queues and resumes. `stuckCount > 0` means orphaned children.

## 3. Metrics — `GET /api/agency/metrics?projectId=...`

`projectId` optional: known id scopes the report; unknown id returns
`404 project_not_found`; no id keeps the default active project (P6).

SLA fields: `currentSprint` (done/open/blocked/inProgress/defectTasks,
daysRemaining), `throughput` (completed/open), `sla` (completedOnTime,
completedTotal, compliance), `utilization` (capacity/load/percent/
overAllocated[]), `tokens` (roleBudget, byRole, exhausted[]), `defects`
(count/rate), `leadTime` (avgHours/samples), `escalations` (open, byLevel).

## 4. Savings — `GET /api/agency/savings`

Returns rtk + caveman token savings (`tokenSavings.collect({ spentTokens })`).
No SLA threshold in code; record for the daily cost report.

## 5. Workload — `GET /api/agency/workload`

Returns `{ roster: [...] }`: loadHours, freeHours, utilization, tokenToday,
tokenCapacity, tokenUtilization, tokenExhausted, tokenDay, tokenStale,
status, activeTaskId, activeTaskTitle, sessionStatus.

## 6. SLA signals and responses

### 6.1 Stuck subagents (health.stuckSubagents)

`stuckCount > 0`. Health read writes nothing; recovery runs on the autonomy
path (`recoverStuckAutopilot`, `reapStaleGoalRuns`). Do not "reap" by
polling. If they persist, record and raise a decision only if scope/budget/
risk changes (§7). Never restart OpenCode (§8).

### 6.2 Blocked tasks

`metrics.currentSprint.blockedTasks > 0` or tasks with `status: "blocked"`
carrying `blockedReason`.

- `role token budget exhausted: <role> used X of Y` — daily cap hit (default
  4,000,000 tokens/role/day; `orchestrator_lead` uncapped). Stays blocked
  until next local day or fresh collection. Do not bypass; raise a decision
  if more is genuinely needed (§7).
- `no capacity: <agent> has Nh free, needs Mh` — rebalance to a free same-
  role agent.
- `awaiting <gate label>` — gate wait (§6.3).

### 6.3 Gate waits

Only an agent caller with the `approve` scope may call
`POST /api/agency/approve` (`{ taskId, gate }`). Service Desk does not
approve. Escalation ladder: Product Owner (L1) → Orchestrator (L2) →
Client (L3); `BLOCK_ESCALATION_MS` defaults to 24h.

### 6.4 Queue debt

`health.queue.pending > 0` (ticks parked because no provider could serve).
Check `health.provider`; a served tick pays the debt when the provider
recovers. Run `tools/queue_check.js`. Do not restart to clear the queue.

### 6.5 Token budget exhaustion

`metrics.tokens.exhausted[]` non-empty or `workload[].tokenExhausted: true`.
Confirm `workload[].tokenDay` equals today; if `tokenStale: true`,
re-collect before acting. Exhausted roles wait for the next local day.

### 6.6 Provider health

`health.provider.ok: false`. If `quotaExhausted: true`, wait for reset; work
queues, not drops. If `error`, inspect the probe session. Do not restart
OpenCode. Notify owner only if prolonged or a committed date changes (§7).

### 6.7 Over-allocation and defects

`metrics.utilization.overAllocated[]` non-empty, rising
`metrics.defects.rate`, or `metrics.sla.compliance < 1`. Rebalance tasks;
review defect tasks. Execution fixes are ours; scope/date changes are
strategic (§7).

## 7. Escalation and owner contact

Strategic only (`DECISION_POLICY.strategic`): scope/acceptance changes, sprint
content/priority, budget spend or moves, accepting a known defect/risk to
hit a date, approaches with different business outcomes, or anything changing
what the client receives, when, or at what cost.

- Strategic: `POST /api/client/decision`; office delivers to owner channel;
  owner answers via `POST /api/client/decision/answer` or console.
- Operational status only: `POST /api/client/notify` with `{ "text": "..." }`
  (max 4000 chars). Not a decision; must not be used for approval.
- Execution-level decisions are made here and recorded in the activity
  journal; do not escalate them.

## 8. Daily checks

1. `GET /api/agency/health` — provider ok, stuckCount 0, queue pending low,
   autonomy enabled and not unexpectedly stopped.
2. `GET /api/agency/metrics` — blockedTasks, defects.rate, sla.compliance,
   utilization.percent, tokens.exhausted.
3. `GET /api/agency/workload` — no tokenStale, no unexplained
   tokenExhausted, capacity not over-committed.
4. `GET /api/agency/savings` — record daily savings.
5. `GET /api/agency/checks` — office check sweep verdict; if red, fix
   guarded code, never the check.
6. `GET /api/agency/standup` (read only) — review blockers. Record a
   standup only via `POST /api/agency/standup` (F-17: reads never write).

## 9. Rollback and restart

- Never restart OpenCode: it aborts every running subagent and drops
  in-flight work. A stuck autopilot session is recoverable by interrupting,
  not restarting.
- Do not edit anything under `state/` while the server runs; server owns it
  in memory. Use the API.
- A service restart is only with owner awareness, recorded as an execution
  decision. Notify owner before and after.
- Code changes are committed locally before the task leaves `in_progress`;
  a `code` deliverable carries the commit SHA in `deliverable.ref`. Never
  push, open a PR, or tag without owner go-ahead.
- Recoverability outranks features.
