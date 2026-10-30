# Office Runbook & SLA Monitoring

Reference for operating the Virtual Office service. Source of truth is the API; do not read `state/` JSON while the server is running.

## 1. Service health check list

Run these as a sequence before claiming the office is healthy.

- **Agency API reachability** — `GET /api/agency/state` returns 200 and parseable JSON; `board`, `tasks`, `roster` present.
- **Board integrity** — task/sprint arrays are arrays; task statuses are valid; no orphaned sprint refs.
- **Provider health** — `GET /api/agency/health`: `provider.ok` true, or a *recorded* quota exhaustion (not an unobserved failure).
- **Stuck subagents** — same call: `stuckCount` should be 0; any reaped child goes to the journal, not the chat.
- **Capacity** — `GET /api/agency/capacity`: `resources.pressure` not `critical`; no role over 100% (run `GET /api/agency/workload`).
- **Token budget** — `GET /api/agency/tokens`: per-role spend under the daily role budget; `allowed` true unless an explicit refusal is in effect.
- **Autonomy** — capacity payload `autonomy.stopped` only if `.autonomy_stop` exists; otherwise loop must be enabled.
- **Persistence** — every mutation succeeded; on a save error the server refuses further writes; check the journal, not guesses.

## 2. Key endpoints

All reads are GET. Base: office API (port from deployment). Auth via existing agency token header (`X-Agency-Token`); never embed secrets.

| Purpose | Endpoint |
|---|---|
| Board / full state | `GET /api/agency/state` |
| Workload + capacity per role | `GET /api/agency/workload` |
| Metrics (P6 project-scoped) | `GET /api/agency/metrics` |
| Capacity, quota, token plan, host | `GET /api/agency/capacity` |
| Provider health, stuck subagents, models | `GET /api/agency/health` |
| Token spend today | `GET /api/agency/tokens` |
| Token savings (rtk+caveman) | `GET /api/agency/savings` |
| Lessons / retrospectives | `GET /api/agency/lessons` |
| Standup (read; no write) | `GET /api/agency/standup` |
| Models + queue | `GET /api/agency/models` |
| Activity journal | `GET /api/agency/activity` |
| Client/pending decisions | `GET /api/client/status` |

Mutating entry points used in recovery: `POST /api/agency/standup`, `POST /api/agency/escalation/:id/resolve`, `POST /api/autonomy/stop|start`.

## 3. Escalation levels

Blocked work escalates by **age**, not only by re-blocking. Source: `agency.js` `deriveEscalationLevels`, `BLOCK_ESCALATION_MS` (default `24h`, env `AGENCY_ESCALATION_MS`), `ESCALATION_PATH`.

| Level | Owner | Window |
|---|---|---|
| L1 | Product Owner (matrix: product_owner_product_manager) | 0–24h blocked |
| L2 | Orchestrator (matrix: orchestrator_lead) | 24–48h blocked |
| L3 | Client (matrix: client) | ≥48h blocked |

- Level climbs +1 every 24h automatically when state is read or recorded.
- Each row carries `blockedSince`, `reason`, `taskId`, `taskTitle`. On resolve, `POST /api/agency/escalation/:id/resolve` with an optional note; sets `resolvedAt`.
- Escalations are never hidden or dropped; a stale record keeps ageing and its level is recomputed on every read.

## 4. Daily / weekly cadence

Office (agency) cadence, confirmed in source:

- Daily token watch — `daily-watch.js`: bookings from `WATCH_HOUR` (default 8 local) by IT Infrastructure; once per day; no provider call; read-only proposals; never touches config.
- Server standup record — `agency.js:standup()`; write path is explicit `POST /api/agency/standup`. Reads never write (F-17).

Business cadence, confirmed in `business-config.js` (`cadence`) and `business-schedule.js`:

- **Intake** — every business day from 06:00 — books the day's standing work.
- **Daily digest** — every business day from 07:00 — owner's digest.
- **Weekly report** — Monday from 09:00 — written to file and to the channel.
- **Daily watch** — from 08:00 (see above).

No invented times appear here; if a component lacks a stated time, schedule it via its owning config rather than guessing.

## 5. Incident reporting rule

Never hide a failed check or a loss. If a health check fails, a capacity check degrades, a budget refuses work, a provider goes quota-exhausted, or an escalation age climbs: record it in the journal/activity, report it in the digest or to the owner via `POST /api/client/notify`, and preserve the failed-check output alongside the state backup. Silencing a failure to make the board look green is a defect, not an efficiency.

## 6. Recovery notes

- **Do not restart OpenCode.** Restarting kills running subagents and the in-flight command. If a service restart is truly unavoidable, announce it first; prefer toggling autonomy (`POST /api/autonomy/stop` / `start`) and letting queued work resume.
- Provider quota is not a failure to retry: work queues and resumes automatically; log the refusal, wait for the window to free, do not spin.
- `state/` is server-owned in memory. Use the API for mutations; never edit JSON directly. Back up state before recovery, then restore or revert the commit.
- Consult usage refusals: when a role or provider refuses (token budget, model cooldown, autonomy stop), check `GET /api/agency/health`, capacity's `autonomy.lastRefusal`, and the activity journal before retrying blindly.
- Recovery sequence: create `.autonomy_stop` if needed; capture state backup + logs; revert bad commit or restore backup; notify owner with state checksum + commit; record a lesson via `POST /api/agency/lessons`; remove the stop only after verification.

---

Produced for task_e26z03.