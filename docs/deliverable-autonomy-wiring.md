# Deliverable: autonomy wired to agency API

## Scope
Confirmed from code only (no commands run). Files read: `virtual-office/server.js`, `virtual-office/agency.js`, `virtual-office/work-queue.js`, `virtual-office/office-context.js`.

## Wiring (end-to-end)

### 1) Autonomy loop / tick scheduler (`server.js`)
- `startAutonomy()` (L1661): schedules adaptive timer (`autonomyIntervalMs()`: 5 min when `hasInProgressTask()`, else `AUTONOMY.intervalMs`) to call `runAutonomyTick()`; logs start. Boot wiring (`require.main===module`, L1707+): `loadState()`, `serviceDrift.record()`, `clearRestartKillSwitch()`, `reapStaleGoalRuns()`, `startAutonomy()`, `startDispatcher()`, startup tick after 3s (`runAutonomyTick()`), `startQueueDrain()`, `dailyWatch.startDailyWatch()`, client/bridge timers.
- `runAutonomyTick()` (L1084): single-flight guard (`autonomyTickInFlight`); delegates to `runAutonomyTickInner()`.
- `runAutonomyTickInner({fromQueue})` (L1097): resets day/standup; selects model (`router.selectModel()` / `router.isFreeModel()`). No provider -> `workQueue.enqueue({kind:'autopilot_tick', reason:'no model provider available...'})`, records refusal, notifies owner, schedules `drainQueueOnce()`. Applies budget/rate gate via `autonomyTickAllowed()` (`hourlyTickCap()` + `claimAutonomyStep()` for paid ticker). For paid ticker: `checkTokenBudget()`, `reapStaleGoalRuns()`, max-concurrent guard. Picks/creates pinned autopilot session (`getAutopilotSession(model.key)`), recovers stuck work (`recoverStuckAutopilot()`, `recoverStalledDelegations()`), reads board `agency.state(localDate())`, builds `tickPrompt` with exact board API curl commands, dispatches prompt (`promptAutopilot()` -> `opencode api session.prompt`, waits/verifies with `providerVerdict()`), records router outcome, settles queue debt (`workQueue.settle('autopilot_tick','served by the tick')`), notifies owner / `checkAuthority()`. Releases claimed step on unfired tick.

### 2) Agency board/API surface used by autonomy (`server.js` routes -> `agency.js`)
- Tick prompt embeds agency API calls (L1300-L1306): `GET /api/agency/state`, `POST /api/agency/task/:id/status`, `PATCH /api/agency/task/:id` (deliverable), `POST /api/agency/advance` (plus review accept/request-changes via status). Auth: `X-Agency-Token: owner.$(cat OWNER_SECRET_FILE)`.
- Route handlers: `GET /api/agency/state` -> `agency.state(localDate())` (L3557). `POST /api/agency/task/:id/status` -> `agency.setTaskStatus()` (L3749). `PATCH /api/agency/task/:id` -> `agency.updateTask()` (L3724). `POST /api/agency/advance` -> `agency.advanceTask()` (L3646). Also `POST /api/agency/task` create (L3617), workload/metrics/checks/health routes present.
- Direct server-side agency use for autonomy: `agency.dispatchBacklog()` in `startDispatcher()` (L1681-L1702); `agency.state()` inside tick for board snapshot and in `hasInProgressTask()`; `agency.pendingDecisions()` in live/status.

### 3) Queue wiring (`work-queue.js`, used by `server.js`)
- `work-queue.js`: persistent queue (`STATE_DIR/work-queue.json`). `enqueue({kind,payload,reason,sessionID})` dedupes one waiting item per kind; `pending()/all()`; `drain(handler,{max,minIntervalMs})` retries with backoff gate; `settle(kind,note)` marks waiting debt done; `clear()`.
- Server uses it: enqueue on no provider (L1106) and failed prompt (L1410). `drainQueueOnce()` (L2806) drains when due and ticker not recently alive; requires kill-switch off and hourly tick slot (`autonomyTickSlotAvailable()`), selects model, drains up to 3 `autopilot_tick` items by calling `runAutonomyTick({fromQueue:true})`. `startQueueDrain()` (L2845) runs every 2 min. Successful prompt settles `autopilot_tick` debt.

### 4) Autonomy control API (`server.js`)
- `GET/POST /api/autonomy/budget` (L3281/L3288): read limits; control-scoped update of `AUTONOMY` fields (`dailyTokenBudget,maxStepsPerDay,maxTicksPerHour,maxConcurrentRuns,staleSessionMinutes,roleTokenBudget,intervalMs`) and `agency.setRoleTokenBudget()`.
- `GET /api/autonomy/status` (L3323): usage/refusals/last tick/active runs/kill-switch state.
- `POST /api/autonomy/reap` (L3355, control): `reapStaleGoalRuns()`.
- `POST /api/autonomy/tick` (L3362, control): manual tick (`423` if stopped).
- `POST /api/autonomy/stop|start` (L3370/L3377, control): creates/removes `AUTONOMY_KILL_FILE` (`isAutonomyStopped()`).

## Key function map
- `server.js`: `startAutonomy`, `autonomyIntervalMs`, `runAutonomyTick`, `runAutonomyTickInner`, `autonomyBudgetConfig`, `autonomyTickAllowed`, `hourlyTickCap`, `autonomyBudget`, `claimAutonomyStep`, `releaseAutonomyStep`, `recordAutonomyRefusal`, `getAutopilotSession`, `autopilotSessionID`, `promptAutopilot`, `providerVerdict`, `drainQueueOnce`, `startQueueDrain`, `startDispatcher`, `reapStaleGoalRuns`, `recoverStuckAutopilot`, `recoverStalledDelegations`, `isAutonomyStopped`.
- `work-queue.js`: `enqueue`, `pending`, `all`, `drain`, `settle`, `clear`.
- `agency.js`: no autonomy/tick functions; board/domain API consumed by server (`state`, `dispatchBacklog`, `setTaskStatus`, `updateTask`, `advanceTask`, etc.).
- `office-context.js`: no autonomy/tick wiring (no matches).

## Real gap / tension
- Queue drain is blocked by `autonomyTickSlotAvailable()` in `drainQueueOnce()` (L2823) even though queued ticks are passed as `fromQueue` and `runAutonomyTickInner()` exempts queued work from some ticker budget/concurrency checks (L1133-L1139, L1154-L1166). This can strand owed `autopilot_tick` work until an hourly slot opens.
- Autonomy-to-board mutation is indirect: the tick prompt instructs the LLM to call `/api/agency/*`; correctness depends on model compliance (server does not itself advance tasks except dispatch/backlog reads). No direct autonomy function in `agency.js`.

## Verification (tests/checks; named only, not run)
- `virtual-office/tools/autonomy_api_test.js`
- `virtual-office/tools/autonomy_budget_test.js`
- `virtual-office/tools/queue_check.js` (queue-path check referenced by tick prompt)
- `virtual-office/tools/agency_transition_test.js` (task status/transition rules used by agency API)
- `virtual-office/tools/agency_rules_test.js` (board rules)
