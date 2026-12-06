# Runbook: SLA & Monitoring (Virtual Office)

## Purpose
Operational runbook for monitoring the Virtual Office service, its SLA/health signals, and routine checks. It covers what to watch, where to read it, and how to respond when signals degrade. This is a runbook per SOP-9.1 (owner, health confirmation, failure modes, first diagnostic step). Source: `server.js`, `agency.js`, `daily-watch.js`, `docs/sop-virtual-office.md`.

- **Owner (service/runbook):** Service Desk (`sd`, Operations, first line) owns intake/triage; DevOps/SRE (`dso`) + Platform/Operations roles own diagnosis/correction (SOP-9.1, SOP-9.2 context).
- **Service:** Virtual Office API server (`server.js`, default port 9012). State is held in server memory and persisted by the server; do not hand-edit `state/` while the server runs.

## Key endpoints (read-only checks)
All are JSON GET endpoints (unless noted). Auth follows the office token model (`X-Agency-Token`); use the owner token for board reads.

| Endpoint | What it returns (source) | Use for |
|---|---|---|
| `GET /api/agency/health` (`server.js:3057-3075`) | `provider` (from `detectProviderHealth`), `stuckSubagents`/`stuckCount` (from `reapStuckSubagents`), `models` (`router.status()`), `queue.pending` (`workQueue.pending().length`), `autonomy` (`enabled`, `stopped`, `lastTickAt`, `stepsToday`, `queuedStepsToday`) | First diagnostic: is provider usable, is queue backing up, are subagents stuck, is autonomy running/stopped? |
| `GET /api/agency/metrics` (`server.js:2587-2590`, `agency.js:1467-1591+`) | Project-scoped delivery metrics: `currentSprint` (daysRemaining, done/open/blocked/inProgress), `leadTime.avgHours/samples`, `utilization` (capacity/load/percent/overAllocated), `tokens` (byRole, exhausted), `defects` (count/rate), `sla` (`completedOnTime`, `completedTotal`, `compliance`), `throughput`, `escalations.open`, `velocity` per sprint, `project(s)` progress | SLA/throughput/utilization review; confirm what the board actually records (SOP-9.2). |
| `GET /api/agency/state` (`server.js:2582-2585`) | Full board state via `agency.state()` (board, tasks, roster, metrics, standup context) | Ground-truth board view; cross-check a metric against tasks/roster. |

Related read endpoints (same server): `/api/agency/workload`, `/api/agency/capacity`, `/api/agency/checks`, `/api/autonomy/status`, `/api/autonomy/budget`.

## How to confirm healthy (first diagnostic)
1. `GET /api/agency/health`: `provider.ok` true (or understood), `stuckCount` 0, `queue.pending` not growing unexpectedly, `autonomy.stopped` false when autonomy is expected.
2. `GET /api/agency/metrics`: `currentSprint.blockedTasks` not rising, `utilization.overAllocated` empty, `tokens.exhausted` empty (or explained), `sla.compliance` stable, `escalations.open` 0 or owned.
3. `GET /api/agency/state` (or `/api/agency/workload`) to identify the specific blocked task/overloaded or exhausted role.
4. Check server process/logs and the daily watch marker only via normal ops channels; do not read `state/` files while server is running except through operator tooling.

## SLA / metrics signals (what to watch)
Metrics are derived in memory by `agency.metrics()` (`agency.js:1467+`); no fixed numeric SLA target is coded — measure against what the board records (SOP-9.2). Thresholds below are desk operating lines, not code/config.

| Signal | Source field | Watch for (degraded / broken) |
|---|---|---|
| Blocked tasks | `metrics.currentSprint.blockedTasks`, task statuses in state | Degraded: any blocked task without owner/action. Broken: blocked count rising or blocking the critical path; raise per incident path. |
| SLA compliance | `metrics.sla.compliance` (`completedOnTime/completedTotal`, `agency.js:3013-3017`) | Degraded: < 1.0. Broken: < 0.8 over >=5 completed tasks (desk threshold). A task is on time when no `dueAt` or `completedAt <= dueAt`. |
| Lead time | `metrics.leadTime.avgHours`, `samples` (`agency.js:3014-3019`) | Degraded: average rising between reads. Broken/blind: `samples == 0` while finished tasks exist (missing `startedAt`/`completedAt`). |
| Utilization | `metrics.utilization.percent`, `overAllocated` (`agency.js:2991-2996`) | Degraded: any role over-allocated (`loadHours > capacityHours`). Broken: over-allocated and backlog not draining. |
| Token budget (role) | `metrics.tokens.byRole`/`exhausted` (`agency.js:2997-3011`); role cap default 4,000,000 (`agency.js:202`) | Degraded: role >= 90% cap. Broken: `tokenExhausted` true — assignment refused (`role_token_budget_exhausted`). |
| Provider/quota/queue | `/api/agency/health` `provider`, `queue.pending` | Degraded: provider not ok but queue stable. Broken: provider not ok and queue grows / no tick served. Do not restart for quota exhaustion. |
| Autonomy/stuck runs | `/api/agency/health` `autonomy`, `stuckSubagents` | Degraded: stale `lastTickAt` or stuck subagents present. Broken: autonomy stopped unexpectedly or stuck count growing. |
| Escalations/defects | `metrics.escalations.open`, `metrics.defects.rate` | Degraded: open escalation unowned. Broken: rising defect rate or unresolved escalation breaching expected response. |

## Routine checks
- **Daily watch (SOP-9.4, `daily-watch.js`):** once per local day (default hour 08:00 local, `WATCH_HOUR`), books 1h Operations task for IT Infrastructure (`iti`) to look for token-saving changes. It must not touch ticker/work queue/step counters or change config; findings are proposals only. Marker: `state/daily-watch.json` (server-owned; inspect via ops tooling, not by editing).
- **Daily SLA/health pass:** read `/api/agency/health`, `/api/agency/metrics`, `/api/agency/state`; record blocked tasks, SLA compliance, lead-time samples, utilization/overAllocated, token exhaustion, escalations.open.
- **Token budget:** check global autonomy budget (`/api/autonomy/budget`, `/api/autonomy/status`) and per-role budgets (`/api/agency/workload` or metrics.tokens). Do not exceed owner budget; report overruns (AGENTS rule / agency decisions).
- **Service drift:** confirm running code matches expected deployed tree before diagnosing behavior as a code bug (see `service_drift` verdict in server tick/state block; use ops drift check tooling). A stale service is an ops incident, not a code fix.
- **Checks sweep:** `GET /api/agency/checks` for office self-check phase/red rows when available.

## Incident / blocked handling (escalation per SOP)
- **First line (Service Desk):** intake, triage, user/owner communication, known-error lookup; record evidence (endpoint, timestamp, values). Do not re-arm stopped autonomy or restart service as a guess.
- **Second line (DevOps/SRE, Cloud, IT Infra, DBA, NetSec, SOC):** diagnosis, correction, runbook changes. Escalate provider/quota, stuck subagents, service drift, runtime faults.
- **Third line (PO / specialist engineering):** product/code change required.
- **SOP-9.3:** every incident produces a recorded cause; if cause unknown, open a problem record. A restart is mitigation, not closure.
- **Escalate to owner decision** only for strategic forks: scope/sprint/priority/spend beyond budget/accepted risk (SOP-2.2, AGENTS). Execution choices stay with roles.
- **Blocked-by-gate:** request the correct approver; do not bypass gates (SOP-4.x, AGENTS).

## Recovery pointers
- **State ownership:** server holds state in memory and overwrites disk; never edit `state/` while server is running. Use API endpoints for mutations.
- **Git restore/recoverability:** code changes must be committed locally before task leaves `in_progress`; deliverables of kind `code` carry commit SHA in `deliverable.ref`. For bad code changes, prefer `git` inspection/revert/recovery in the repo (never push/open PR/tag without owner go-ahead). Never commit `state/` or secrets (`state/client.json` is gitignored).
- **Quota/provider outage:** do not restart to "fix" quota. Park/retry per router/queue behavior; report and hand to DevOps/SRE/owner as needed.
- **Service drift/stale process:** follow service-drift procedure (prove drift, commit serving files, controlled restart via approved tool/credential). Desk does not restart directly.
- **After mitigation:** record cause, evidence, and next action in task/lesson/incident record; confirm health endpoints return to expected values.

## Limits / gaps
- This runbook is based on static code/doc reads (no live API calls, no commands run). Live values (port, budgets, tokens, queue) depend on environment/runtime.
- `agency.metrics()` has more fields than summarized (velocity/defects/project progress); read source for exact shape when debugging.
- No numeric SLA targets are defined in code; only `sla.compliance` is computed. Thresholds here are desk operating guidance.
- `/api/agency/health` provider/stuck-subagent details depend on `detectProviderHealth`/`reapStuckSubagents` implementation (not fully read here); treat as first diagnostic, then inspect server logs/code.
- Existing companion runbooks: `docs/office-operations-runbook-2026-12-05.md`, `docs/office-sla-monitoring-runbook-2026-12-06.md` (more detailed). Keep this doc consistent with them.
