# Office SLA monitoring runbook — 2026-12-06

<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

## Scope

The service desk's 3am page for the office's own service level: what the office measures
about itself, where each number comes from, what a degraded number looks like, and the
exact command or board call to make when one does. It extends
`docs/office-operations-runbook-2026-12-05.md` — that runbook owns the operating
procedures (stale service, service down, credentials, the review lane, the
knowledge-graph guard, the token budget); this one owns the numbers and their triage. It
covers board task `task_3qhu0v` ("Runbook & SLA monitoring", phase Operations, owner `sd`,
4h). Written from the source in `/home/opencode/virtual-office` only: the code is the
source of truth, `docs/agency-decisions.md` the authority, and the desk's scope the
Operations phase (`agency.js:111`, `agency.js:291`). **The code sets no threshold for SLA
compliance, lead time, velocity or utilisation** — every threshold below marked "desk
threshold" is the desk's own operating line, not the office's configuration.

## The numbers

| Signal | Where it comes from (route or function, file:line) | What it means | Healthy | Degraded | Broken |
|---|---|---|---|---|---|
| Tick success | `GET /api/autonomy/status` → `usage.ticksLastHour`, `usage.lastTickAt`, `usage.refusals` (`server.js:3171-3201`); interval 10 min (`server.js:437`), caps 6 ticks/hour (`server.js:451`), 100,000 steps/day (`server.js:444`) | The office's own loop is running; refusals carry a reason: `hourly_tick_cap` (`server.js:767`), `daily_steps_cap` (`server.js:810`), `daily_token_budget` (`server.js:1145`), `no_provider` (`server.js:1109`), `max_concurrent` (`server.js:1162`) | A tick within the last 30 min, no refusal counted | Last tick 30–60 min old, or a refusal counted while ticks still fire | No tick for over an hour, or `stopped: true` (desk threshold) |
| Provider availability | `GET /api/agency/health` → `provider.ok`, `provider.quotaExhausted`, `queue.pending` (`server.js:4042-4060`), probed by `detectProviderHealth` (`server.js:2552-2576`); router state at `GET /api/agency/models` (`server.js:4011-4017`) | Whether a model provider can serve the office at all | `provider.ok` true | `provider.ok` false with work queued — the tick is parked (`server.js:1103-1109`) | `provider.ok` false and the queue grows with no tick served |
| Daily token budget | `GET /api/autonomy/budget` → `autonomy.dailyTokenBudget` (`server.js:3129-3134`; default 12,000,000, `server.js:460`); spend from `checkTokenBudget` (`server.js:943-995`), also in `GET /api/agency/capacity` (`server.js:3232-3261`) | The office's global backstop for the day's tokens | `spentToday` < 90% of the budget | `spentToday` ≥ 90% of the budget (desk threshold) | `spentToday` ≥ budget, or a refusal with reason `daily_token_budget` (`server.js:1145`) |
| Per-role token budget | `GET /api/agency/workload` → `tokenToday`, `tokenCapacity`, `tokenUtilization`, `tokenExhausted` (`server.js:3460-3463`, `agency.js:1367-1372`); cap 4,000,000 (`agency.js:202`), exhausted at `used >= roleTokenBudget` (`agency.js:252`), orchestrator lead uncapped (`agency.js:230`); `GET /api/agency/metrics` → `tokens.byRole`, `tokens.exhausted` (`agency.js:2997-3011`) | Whether one role may take more work today | Every role's `tokenUtilization` < 0.9 | A role at ≥ 0.9 of its cap (desk threshold) | `tokenExhausted` true — assignment to it is refused with `role_token_budget_exhausted` (`agency.js:2075`) |
| SLA compliance | `GET /api/agency/metrics` → `sla.compliance`, `sla.completedOnTime`, `sla.completedTotal` (`agency.js:2971`, `agency.js:3013-3017`) | Share of finished tasks completed on time; a task is on time when it has no `dueAt` or `completedAt <= dueAt` | `compliance` = 1.0 | `compliance` < 1.0 — a finished task missed its date | `compliance` < 0.8 over 5 or more completed tasks (desk threshold) |
| Task lead time | `GET /api/agency/metrics` → `leadTime.avgHours`, `leadTime.samples` (`agency.js:2960-2965`, `agency.js:2990`) | Mean hours from `startedAt` to `completedAt` over the finished tasks | `samples` > 0 and the average within the board's estimate hours | The average rising between two reads | `samples` = 0 while the sprint has finished tasks — the measure is blind, not the office slow (a task with no `startedAt` gives no sample, `agency.js:2961`) |
| Utilisation | `GET /api/agency/metrics` → `utilization.percent`, `utilization.overAllocated` (`agency.js:2991-2996`); per role `GET /api/agency/workload` → `utilization` (`agency.js:1366`) | Load hours over capacity hours | `overAllocated` empty | `overAllocated` names a role with `loadHours > capacityHours` (`agency.js:2995`) — the code's own rule | Over-allocated and the `backlog` queue is not draining (`server.js:1203-1205`) |
| Velocity | `GET /api/agency/metrics` → `velocity[]` per sprint: `committedPoints`, `completedPoints`, `defects`, `defectRate` (`agency.js:2942-2958`) | Points committed and completed per sprint, with its defect rate | The active sprint's `completedPoints` rising towards `committedPoints` | `completedPoints` flat across two reads | `defectRate` rising across sprints, or a closed sprint short of its commitment — `committedPoints` is recomputed from live tasks (`agency.js:2952`), so a closed sprint's commitment is not a snapshot (`docs/agency-decisions.md:38`) |
| Service drift verdict | The tick's state block `service_drift = ...` (`server.js:1348`) from `serviceDrift.verdictLine` (`service-drift.js:163-173`); boot record `state/service.json` (`service-drift.js:32`). No route serves it | Whether the running process still serves the tree's code (`service-drift.js:104-118`) | `clean`, or `moved` with serving code unchanged | `unknown` — no boot record, so the verdict cannot be trusted | `STALE` — serving code moved (`service-drift.js:117`) |
| Office check sweep | `GET /api/agency/checks` → `phase`, `passed`, `failed`, `red` (`server.js:3410-3426`); phases `not run` / `sweeping` / `swept` / `cut short` (`office-checks.js:315-318`); sweep every 15 min (`office-checks.js:50`) | Whether the office's own check inventory is green | `phase` `swept` and `failed` 0 | `phase` `sweeping` or `cut short` | `phase` `not run`, or `failed` > 0 with a red row |

## Thresholds and actions

Each row gives the threshold, the role that owns it, and the action in order. The desk
reads and records; it does not change scope, budget or accepted risk.

| Signal | Threshold (degraded → broken) | Owner | Action, in order |
|---|---|---|---|
| Tick success | Degraded: last tick 30–60 min old, or a refusal counted. Broken: no tick over an hour, or `stopped: true` | Orchestrator (`orch`, `orchestrator_lead`) | 1. Read `GET /api/autonomy/status` → `usage.refusals`, `usage.lastRefusal`. 2. `kill_switch`/`disabled`: ask the Orchestrator (`control`, `agency.js:128`) to run `POST /api/autonomy/start` (`server.js:3225-3230`); the desk does not re-arm a stopped office. 3. `no_provider`/`daily_token_budget`: use the matching row below. 4. `max_concurrent`: wait — the cap is 3 runs (`server.js:1159`, `server.js:438`). |
| Provider availability | Degraded: `provider.ok` false with work queued. Broken: `provider.ok` false and the queue growing with no tick served | DevOps/SRE (`dso`, `devops_sre`; holds `control`, `agency.js:127`) | 1. Read `GET /api/agency/health` → `provider.quotaExhausted`. 2. Run `node /home/opencode/virtual-office/tools/probe_models.js` to see which provider can serve; the office parks the tick and drains the queue on its own cadence (`server.js:1103-1109`; retry interval 5 minutes, `server.js:467`). 3. Do not restart the service for a quota error — a restart does not create quota. 4. Hand the provider state to DevOps/SRE and notify the owner. |
| Daily token budget | Degraded: `spentToday` ≥ 90% of `dailyTokenBudget`. Broken: `spentToday` ≥ budget, or a `daily_token_budget` refusal | Orchestrator (`orch`); a cap change needs `control` (`server.js:3137`) | 1. Read `GET /api/autonomy/budget` and `GET /api/agency/capacity`; report the figure to the Orchestrator. 2. The desk may not raise the cap: the owner token carries `board` and `client` only (`agency.js:139`), so `POST /api/autonomy/budget` is refused without `control` — ask DevOps/SRE or the Orchestrator to run it with `{"dailyTokenBudget": <n>}` (`server.js:3136-3153`). 3. The office does not exceed the owner's budget: an overrun is an item for the owner's digest, not a spend (`docs/agency-decisions.md:164-167`). 4. The day's measurement resets at the local day boundary (`server.js:954-957`). |
| Per-role token budget | Degraded: a role at ≥ 0.9 of its cap. Broken: `tokenExhausted` true | The role's own manager; the Orchestrator sequences the work | 1. Read `GET /api/agency/workload` and name the role; do not delegate to it — the tick block marks it `(EXHAUSTED - do not delegate here)` (`server.js:1384-1388`). 2. Move the work to a role with capacity: `POST /api/agency/assign` with `{"taskId":"<TASK_ID>","ownerId":"<ROLE_ID>"}` (`server.js:3479-3487`). 3. A refusal of `no_eligible_agent` (`agency.js:2089`) means no role can take it — report it to the Orchestrator. 4. The cap resets with the day's measurement (`agency.js:246`). |
| SLA compliance, lead time, velocity | Degraded: `compliance` < 1.0, the lead-time average rising between two reads, or `completedPoints` flat. Broken: `compliance` < 0.8 over 5 or more completed tasks, or `leadTime.samples` = 0 while the sprint has finished tasks | Product Owner (`po`, `product_owner_product_manager`) and Orchestrator | 1. Read `GET /api/agency/metrics` and `GET /api/agency/state`; name the task that missed its date. 2. The desk does not decide priority — the escalation path is Product Owner → Orchestrator → client (`agency.js:169-173`). 3. Record the finding with `POST /api/agency/lessons` (`server.js:3992-4002`). 4. Raise an owner decision if the gap is a scope, commitment or budget question. 5. Work waiting for capacity is reported, not reordered: the tick's `backlog_waiting_for_capacity` (`server.js:1353`). |
| Utilisation | Degraded: `overAllocated` names a role. Broken: over-allocated and the `backlog` queue is not draining | Orchestrator (`orch`) | 1. Read `GET /api/agency/metrics` and `GET /api/agency/workload`; report the role ids and their load to the Orchestrator — sequencing contending work across roles is the Orchestrator's call. 2. If the load cannot be sequenced inside the current sprint, raise an owner decision. |
| Service drift verdict | Degraded: `unknown`. Broken: `STALE` | DevOps/SRE (`dso`) | 1. Read the verdict from the tick's state block (`server.js:1348`); the boot record is `state/service.json` (`service-drift.js:32`). 2. Run `node /home/opencode/virtual-office/tools/service_drift_check.js` to prove the rule. 3. Commit the serving files first, then `AGENCY_CONTROL_TOKEN=dso.<secret> node /home/opencode/virtual-office/tools/restart_service.js --execute` (`tools/restart_service.js:58-70`); the tool refuses unless the verdict is `stale` and the tree holds no uncommitted serving code (`tools/restart_service.js:14-22`), refuses an API base that is not this host's own loopback and a service that is not an office instance (`tools/restart_service.js:38-45`), and reads the verdict again after the restart (`tools/restart_service.js:570-598`). 4. The desk does not restart the service directly. |
| Office check sweep | Degraded: `phase` `sweeping` or `cut short`. Broken: `phase` `not run`, or `failed` > 0 | The role that owns the failing check; the Orchestrator triages | 1. Read `GET /api/agency/checks` and its `red` rows; name the failing check and hand it to its owning role. 2. The sweep runs every 15 minutes (`office-checks.js:50`). |

## The command sheet

Board reads — the owner secret is never printed, written down or pasted into a report:

```bash
curl -s -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" http://127.0.0.1:<PORT>/api/agency/state
curl -s -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" http://127.0.0.1:<PORT>/api/agency/metrics
curl -s -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" http://127.0.0.1:<PORT>/api/agency/workload
curl -s -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" http://127.0.0.1:<PORT>/api/agency/health
curl -s -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" http://127.0.0.1:<PORT>/api/agency/checks
curl -s -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" http://127.0.0.1:<PORT>/api/agency/capacity
curl -s -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" http://127.0.0.1:<PORT>/api/autonomy/status
curl -s -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" http://127.0.0.1:<PORT>/api/autonomy/budget

curl -s -X POST -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" -H "Content-Type: application/json" -d '{"taskId":"<TASK_ID>","ownerId":"<ROLE_ID>"}' http://127.0.0.1:<PORT>/api/agency/assign
curl -s -X POST -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" -H "Content-Type: application/json" -d '{"status":"in_progress"}' http://127.0.0.1:<PORT>/api/agency/task/<TASK_ID>/status
curl -s -X PATCH -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" -H "Content-Type: application/json" -d '{"deliverable":{"kind":"doc","summary":"what it produced","ref":"docs/<file>.md"}}' http://127.0.0.1:<PORT>/api/agency/task/<TASK_ID>
curl -s -X POST -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" -H "Content-Type: application/json" -d '{"taskId":"<TASK_ID>"}' http://127.0.0.1:<PORT>/api/agency/advance
curl -s -X POST -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" -H "Content-Type: application/json" -d '{"observation":"...","change":"...","appliesTo":"office"}' http://127.0.0.1:<PORT>/api/agency/lessons
curl -s -X POST -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" -H "Content-Type: application/json" -d '{"text":"..."}' http://127.0.0.1:<PORT>/api/client/notify

node /home/opencode/virtual-office/tools/restart_service.js --dry-run
AGENCY_CONTROL_TOKEN=dso.<secret> node /home/opencode/virtual-office/tools/restart_service.js --execute
node /home/opencode/virtual-office/tools/agency_credentials.js list
node /home/opencode/virtual-office/tools/probe_models.js
node /home/opencode/virtual-office/tools/service_drift_check.js
node /home/opencode/virtual-office/tools/sop-consistency-check.js
node /home/opencode/virtual-office/tools/task_citation_check.js
```

Defaults: the port is 9012 (`server.js:7`) and the owner secret file is
`~/.config/virtual-office/owner.secret` (`office-paths.js:82-84`), unless
`AGENCY_OWNER_SECRET_FILE` names another path. Where a command's real output belongs in
the board record: the Orchestrator ran the command; its real output is recorded in the
board deliverable summary for task_3qhu0v. Two routes the desk cannot call with the owner
token: `POST /api/autonomy/budget` and `POST /api/autonomy/start` need `control`
(`server.js:3137`, `server.js:3226`), which belongs to `devops_sre` and `orchestrator_lead`
(`agency.js:127-128`); and `POST /api/agency/approve` needs an approve-scoped role
(`agency.js:122-126`), so the owner token is refused with `role_not_approver`
(`server.js:3514-3516`).

## Escalation

Raise an owner decision with `POST /api/client/decision` (`server.js:4148-4159`) when the
answer changes scope, sprint contents, priority, spend beyond budget, or accepted risk —
not for an execution choice (`server.js:1324-1327`). The desk raises one when the daily
token budget is exhausted and the day's work cannot be done inside it; a provider outage
outlasts the office's own recovery; the SLA is missed for a reason outside the office's
control; or the desk would have to exceed the project budget
(`docs/agency-decisions.md:164-167`). The body fields are the ones `raiseDecision` reads
(`agency.js:3406-3429`): `question` — one sentence naming the fork, up to 400 characters;
`context` — the numbers with their routes and the time of the reading, up to 800
characters; `options` — two or three concrete options, each `{"id":"a","label":"...","note":"..."}`;
`taskId` — `task_3qhu0v`; `requestedBy` — `Service Desk`; `severity` — `strategic` (the
default, `agency.js:3422`).

The office reaches the owner through `POST /api/client/notify` (`server.js:4130-4146`):
`{"text":"..."}`, at most 4000 characters. It needs the `client` scope, which the owner
token carries (`agency.js:139`) and a role credential does not (`agency.js:122-129`). A
decision is delivered to the owner as it is raised (`server.js:4153`); the notify is the
plain-text status the owner reads, and pending decisions are also listed at
`GET /api/client/status` (`server.js:4062-4069`).

## Limits

- Written from the source only. No route was called, no tool was run and no service was
  restarted while writing this; the live figures on this host were not read.
- The code sets no threshold for SLA compliance, lead time, velocity or utilisation; the
  percentages and windows here are the desk's operating thresholds. It does not prove this
  host's drift verdict — read it from the tick's state block or `state/service.json`
  (`service-drift.js:32`).
- The budget figures quoted are the code defaults — 12,000,000 a day (`server.js:460`) and
  4,000,000 a role (`agency.js:202`); the live values are whatever `OFFICE_DAILY_TOKEN_BUDGET`
  and `AGENCY_ROLE_TOKEN_BUDGET` set, and both are runtime state a restart resets to the
  environment (`server.js:460`, `agency.js:202-203`).
- Not covered: the project pipeline, the owner channel's re-pair, the interoffice bridge,
  the systemd unit and the console UI; stale, stopped and mis-credentialed offices are in `docs/office-operations-runbook-2026-12-05.md`.
- No check result is claimed here. Where a command's output is wanted in the board record:
  the Orchestrator ran the command; its real output is recorded in the board deliverable
  summary for task_3qhu0v.
