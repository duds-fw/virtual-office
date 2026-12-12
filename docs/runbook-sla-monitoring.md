# Runbook & SLA Monitoring

Operations runbook for the Virtual Office's own service level. Source of truth:
`agency.js`, `server.js`, `docs/agency-decisions.md`. Reads are pure (F-17);
health writes nothing on read.

## 1. Auth and base URL

- Base URL: `http://127.0.0.1:${PORT}` (default PORT 9012; `process.env.PORT`).
- Every `/api/*` request needs `X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)`.
- Never print, store or paste the owner secret.

## 2. Health — `GET /api/agency/health`

```bash
curl -s -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" \
  http://127.0.0.1:9012/api/agency/health
```

Returns `provider {ok, quotaExhausted, error?}`, `stuckSubagents[] {id,title,agent,parent}`,
`stuckCount`, `models` (router status), `queue {pending}`, `autonomy {enabled,stopped,lastTickAt,stepsToday,queuedStepsToday}`.

Meaning:
- `provider.ok: false` + `quotaExhausted: true` = quota refusal, not a crash; work queues and resumes.
- `provider.ok: false` + `error` = probe session problem; inspect probe.
- `stuckCount > 0` = orphaned child sessions whose parent failed/interrupted.
- `queue.pending > 0` = ticks parked because no provider could serve.
- `autonomy.stopped: true` = kill switch set; office paused.

## 3. Metrics — `GET /api/agency/metrics?projectId=<id>`

```bash
curl -s -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" \
  "http://127.0.0.1:9012/api/agency/metrics?projectId=<PROJECT_ID>"
```

No `projectId` keeps the default active project; unknown id returns `404 project_not_found` (P6).

Key fields:
- `currentSprint`: doneTasks/openTasks/blockedTasks/inProgressTasks/defectTasks/daysRemaining.
- `throughput`: {completed, open}.
- `sla`: {completedOnTime, completedTotal, compliance}. compliance = on-time / total (1.0 if none).
- `utilization`: {totalCapacityHours, totalLoadHours, percent, overAllocated[]}.
- `tokens`: {roleBudget, byRole[], exhausted[]}.
- `defects`: {count, rate}.
- `leadTime`: {avgHours, samples} (hours from startedAt to completedAt).
- `escalations`: {open, byLevel}.
- `velocity[]`: {sprintId, committedPoints, completedPoints, defects, defectRate}.

## 4. Workload — `GET /api/agency/workload`

```bash
curl -s -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" \
  http://127.0.0.1:9012/api/agency/workload
```

Returns `{roster[]}`: loadHours, freeHours, utilization, tokenToday, tokenCapacity,
tokenUtilization, tokenExhausted, tokenDay, tokenStale, status, activeTaskId, activeTaskTitle.

## 5. Checks — `GET /api/agency/checks`

```bash
curl -s -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" \
  http://127.0.0.1:9012/api/agency/checks
```

Returns phase, checks, passed, failed, verdict, red[], at, ms. Phase in
{not run, sweeping, swept, cut short}. `failed > 0` with red rows = broken.

## 6. Signal meanings

- Utilization: loadHours / capacityHours. `overAllocated[]` lists roles with load > capacity. Healthy = empty.
- SLA compliance: share of finished tasks completed on time (`completedAt <= dueAt`, or no dueAt). < 1.0 = a finished task missed its date.
- Lead time: mean hours startedAt→completedAt over finished tasks with both timestamps. `samples` counts them; 0 with finished tasks = measure blind.
- Backlog: `backlog_waiting_for_capacity` in tick state; tasks waiting for a free role. Check `metrics.utilization.overAllocated` and `workload`.
- Token budget: 4,000,000 tokens/role/day (orchestrator_lead uncapped). Exhausted role blocks assignment until next local day.

## 7. Escalation / response

1. Provider down: wait for reset; queue drains on recovery. Do not restart OpenCode.
2. Stuck subagents: health read writes nothing; recovery runs on autonomy path. If persistent, record and raise a decision only if scope/budget/risk changes.
3. Blocked task `role token budget exhausted`: wait for next local day or reassign to a free same-role agent via `POST /api/agency/assign`.
4. Blocked task `no capacity`: rebalance to a free same-role agent.
5. Gate wait (`awaiting <gate>`): only an `approve`-scoped caller may `POST /api/agency/approve {taskId, gate}`. Service Desk does not approve. Ladder: Product Owner → Orchestrator → Client (`BLOCK_ESCALATION_MS` default 24h).
6. Over-allocation / rising defects / compliance < 1: rebalance tasks; review defect tasks. Execution fixes ours; scope/date changes strategic.
7. Strategic changes (scope, budget, risk, dates, client-visible): `POST /api/client/decision`. Operational status only: `POST /api/client/notify {"text":"..."}` (max 4000 chars).
8. Never edit `state/` while server runs; use the API. Never restart without owner awareness.

## 8. Daily checks

1. `GET /api/agency/health` — provider ok, stuckCount 0, queue pending low, autonomy enabled and not stopped.
2. `GET /api/agency/metrics` — blockedTasks, defects.rate, sla.compliance, utilization.percent, tokens.exhausted.
3. `GET /api/agency/workload` — no tokenStale, no unexplained tokenExhausted, capacity not over-committed.
4. `GET /api/agency/checks` — sweep verdict; if red, fix guarded code, never the check.
5. `GET /api/agency/standup` (read only) — review blockers. Record only via `POST /api/agency/standup`.