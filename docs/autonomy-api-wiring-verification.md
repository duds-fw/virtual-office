# Autonomy → Agency API wiring verification

## Scope
Evidence that the office autonomy loop is wired to the agency board API (not direct state-file edits) for reading board state and advancing work. Sources read (file tools only): `opencode-bridge.js` (1-120, grep `agency|autopilot|task|/api/agency`), `server.js` (grep `autonomy|autopilot|opencode-bridge|/api/agency`; key sections around 542-586, 1130-1214, 1340-1379, 1440-1529, 3615-3654, 3704-3728, 3805-3839), `daily-watch.js` (1-60).

## Wiring points

1. **OpenCode execution transport (`opencode-bridge.js`)**
   - `createOpencodeBridge` (lines 62-120) wraps `opencode api ...` via `execFile` (`bin` default `/root/.opencode/bin/opencode`, cwd default `/home/opencode`), exposes `call()/session()/createSession()` for employee sessions (`session.create`, `session.get`, permissions).
   - `server.js:59` imports it: `const { createOpencodeBridge } = require('./opencode-bridge');` (ecosystem/employee session bridge). The autonomy tick uses the OpenCode CLI directly for autopilot prompting (see point 2).

2. **Autonomy tick loop (`server.js`)**
   - Budget/state: `AUTONOMY_KILL_FILE`/`AUTOPILOT_SESSION_FILE` (134,138), `autonomyUsage` counters + daily reset (`556-567`, `604+`, `autonomyBudgetConfig/autonomyTickAllowed` ~796-879), in-flight guard (`autonomyTickInFlight`, 1087/1136-1147).
   - `runAutonomyTickInner` (1149-1529): resets usage/standup, selects model (`router.selectModel()`), enforces/records budget & concurrency (`maxConcurrentRuns`, token budget), reaps stale goal runs, ensures autopilot session (`ensureAutopilotSession`, 1651+), builds tick prompt, then sends to autopilot session.
   - Prompt carries exact agency API commands (1340-1358): `GET /api/agency/state` (read board), `POST /api/agency/task/<TASK_ID>/status` (start/review/done/request-changes), `PATCH /api/agency/task/<TASK_ID>` (record deliverable), `POST /api/agency/advance` (advance phase). Prompt states "The server owns state/agency.json — never read it directly" and uses `X-Agency-Token: owner.$(cat ${OWNER_SECRET_FILE})` against `http://127.0.0.1:${PORT}`.
   - Dispatch: `promptAutopilot` (1486-1529) execs `opencode api session.prompt --param sessionID=...` (`execFile(OPENCODE_BIN, args, {cwd:'/home/opencode', timeout:180000})`), reads provider verdict, records outcome, settles queued `autopilot_tick`; `noteDelegation('opened'/'closed', kind:'autopilot_tick')` records the delegation.
   - Scheduler: startup/timer invokes `runAutonomyTick()` (1715-1778); queued ticks retried (`workQueue.enqueue/settle('autopilot_tick')`).

3. **Agency API surface consumed by autonomy (`server.js`)**
   - `GET /api/agency/state` (3619-3622): returns `JSON.stringify(agency.state(localDate()))` (board/tasks/roster/metrics/standup view).
   - `POST /api/agency/task/:id/status` (3811-3835): parses task id, calls `agency.setTaskStatus(id, body.status, body.reason, req.agencyCaller)`, returns 200/400/404/409 with structured error; notifies collab on success.
   - `PATCH /api/agency/task/:id` (taskMatch, ~3792-3805): calls `agency.updateTask(...)` (used for deliverable recording per prompt).
   - `POST /api/agency/advance` (3708-3722): calls `agency.advanceTask(body.taskId, req.agencyCaller)`.
   - `POST /api/agency/task` (3679+): task creation endpoint (`agency.createTask` path). All handlers delegate to in-memory `agency` engine; server owns state persistence.

4. **Daily watch autonomy-adjacent board wiring (`daily-watch.js`)**
   - `startDailyWatch` (1-60 shown) books one daily board task (marker `state/daily-watch.json`, hour gate, role `it_infrastructure`/`iti`, 1h). It creates ordinary board work (AC2 no provider/session/token spend; AC3 no config changes) so the daily check flows through normal agency task lifecycle.

## How a tick reads/acts on board state
- **Read:** tick gathers server-side context (`agency` state/budget/workload; prompt includes UNTRUSTED DATA summary) and instructs autopilot to `curl GET /api/agency/state` for the live board. No direct `state/agency.json` read (explicitly forbidden in prompt).
- **Act:** autopilot follows prompt's exact curl commands to transition tasks (`POST /api/agency/task/:id/status`), record deliverable (`PATCH /api/agency/task/:id`), and advance phases (`POST /api/agency/advance`), authenticated as owner token. Server validates/translates these into `agency.setTaskStatus/updateTask/advanceTask` calls.
- **Feedback/control:** tick records delegation/opened-closed, provider verdict, budget refusals, queue settle/enqueue; queue drain replays owed `autopilot_tick` work.

## Verification
Tests run by orchestrator: node tools/agency_rules_test.js => 146 passed, 0 failed; node tools/agency_transition_test.js => 99 passed, 0 failed; node tools/project_pipeline_test.js => 119 passed, 0 failed.

## Conclusion
Implemented and verified. Autonomy is wired to agency state through the agency HTTP API: the server-side tick drives an OpenCode autopilot session with board API commands, and the corresponding `/api/agency/*` handlers mutate/read agency engine state (`state/setTaskStatus/updateTask/advanceTask`). No gap found in the inspected wiring; runtime behavior is covered by the orchestrator-run rule/transition/pipeline tests cited above.