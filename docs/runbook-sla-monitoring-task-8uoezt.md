# Runbook & SLA Monitoring

## Purpose
Operational reference for checking the Virtual Office's health, SLA compliance, blocked work, token budget, and autonomy loop. Source of truth is the running API; state files must not be edited while the server runs (server.js owns them in memory).

## Health checks
Base URL: `http://127.0.0.1:9012` (PORT default server.js:8; HOST default server.js:11). Auth: `X-Agency-Token: owner.$(cat ~/.config/virtual-office/owner.secret)` (OWNER_SECRET_FILE default server.js:68-70).

- `GET /api/agency/health` (server.js:3057) — provider health, stuck subagents, model router status, queue depth, autonomy state.
- `GET /api/agency/metrics` (server.js:2587) — SLA, lead time, utilization, tokens, defects, escalations, project progress.
- `GET /api/autonomy/status` (server.js:2365) — step/tick counters, refusals, stopped flag, active runs.
- `GET /api/autonomy/budget` (server.js:2323) — AUTONOMY config (read-only).
- `GET /api/agency/state` (server.js:2582) — board, tasks, escalations, activity.
- `GET /api/agency/workload` (server.js:2604) — per-role capacity/load/tokens.
- `GET /api/agency/savings` (server.js:3019) — rtk/caveman savings.

Example:
```
curl -s -H "X-Agency-Token: owner.$(cat ~/.config/virtual-office/owner.secret)" http://127.0.0.1:9012/api/agency/health
```

## Key metrics to watch
- SLA: `metrics().sla` = {completedOnTime, completedTotal, compliance} (agency.js:1565-1569). On-time = done tasks where `!dueAt || completedAt <= dueAt` (agency.js:1525).
- Overdue: no dedicated metric; derive from `/api/agency/state` tasks with `dueAt < now` and status != `done`.
- Blocked: tasks with status `blocked` (agency.js:175); sprint `blockedTasks` count (agency.js:1539); escalations open by level (agency.js:1590-1596).
- Token budget: per-role cap default 1,000,000 (agency.js:100, env `AGENCY_ROLE_TOKEN_BUDGET`); global backstop 12,000,000 (server.js:485). Utilization/exhausted per role (agency.js:118-125, 1549-1563). A role at/over cap is refused work and its task blocked (agency.js:840-855).
- Autonomy stuck: stale autopilot session after 10 min (server.js:470); stalled delegation after 5 min (server.js:475); max 3 concurrent runs (server.js:463); 6 ticks/hour (server.js:476); 100,000 steps/day (server.js:469); tick every 10 min (server.js:462). Kill switch file `.autonomy_stop` (server.js:36).
- Escalation aging: `BLOCK_ESCALATION_MS` default 24h (agency.js:87, env `AGENCY_ESCALATION_MS`); levels 1 PO, 2 Orchestrator, 3 Client (agency.js:81-85).

## Thresholds / defaults (code)
- Role token budget: 1,000,000 tokens/day (agency.js:100).
- Global token backstop: 12,000,000/day (server.js:485).
- Blocked escalation window: 24h/level (agency.js:87).
- Stale session: 10 min (server.js:470); stalled delegate: 5 min (server.js:475).
- Queue retry interval: 5 min (server.js:492).
- Autonomy verdict wait: 90s (server.js:496).
- Console session TTL: 12h (server.js:73).

## Routine checks
1. `GET /api/agency/health` — provider.ok true, stuckCount 0, queue.pending low.
2. `GET /api/autonomy/status` — ticksLastHour <= 6, refusals empty/low, stopped false, activeRuns <= 3.
3. `GET /api/agency/metrics` — sla.compliance near 1.0, blockedTasks 0, tokens.exhausted empty, utilization.overAllocated empty.
4. `GET /api/agency/state` — no open escalations at level 3; blocked tasks reviewed.
5. Confirm `.autonomy_stop` absent unless intentionally paused.

## Escalation / response steps
- Provider quota exhausted (`provider.ok false` / `quotaExhausted true`): health endpoint reports it (server.js:1878-1898); queue retries every 5 min (server.js:492); do not spin ticks. Notify owner if prolonged.
- Stuck subagents: health auto-reaps (server.js:3059); manual `POST /api/autonomy/reap` (server.js:2397, control scope).
- Stuck autopilot session: `recoverStuckAutopilot` interrupts after staleSessionMinutes (server.js:1989-2015); stalled delegations after stalledDelegateMinutes (server.js:2028-2044).
- Token budget exhausted role: task blocked with reason (agency.js:843-855); wait next local day or adjust via `POST /api/autonomy/budget` (control scope, server.js:2330) — changing budget is an owner-level decision.
- Autonomy stopped: remove `.autonomy_stop` or `POST /api/autonomy/start` (server.js:2419); stop via `POST /api/autonomy/stop` (server.js:2412).
- Blocked task escalation: levels age every BLOCK_ESCALATION_MS (agency.js:1315, 1350); level 3 escalates to Client (agency.js:84). Resolve via reassignment/decision; do not bypass gates.
- A task reaches `done` only with a deliverable carrying commit SHA for code (P3); acceptance requires QA + Product Owner (P7/P8).