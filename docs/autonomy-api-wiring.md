# Autonomy–Agency API Wiring

Scheduler/tick in `server.js` drives agency work: each tick reads the board via
`agency.state()`, builds a work list, and runs an autopilot session that mutates
tasks through the agency HTTP API. No production code changed for this doc.

## Where wired (`server.js`)

- Kill-switch file: `AUTONOMY_KILL_FILE = path.join(__dirname, '.autonomy_stop')` (L134); `isAutonomyStopped()` (L698).
- Config: `const AUTONOMY = { … }` (L485); retry/verdict constants `QUEUE_RETRY_INTERVAL_MS` (L522), `VERDICT_WAIT_MS`/`VERDICT_POLL_MS` (L526-527).
- Usage state: `autonomyUsage` (L556); `STEP_COUNTERS` (L551); `autonomyTimer` (L568).
- Budget/gates: `autonomyBudgetConfig()` (L796), `autonomyTickAllowed()` (L841), `autonomyBudget()` (L889), `claimAutonomyStep()` (L911), `releaseAutonomyStep()` (L919), `recordAutonomyRefusal()` (L933), `migrateAutonomyUsage()` (L773).
- Tick: `runAutonomyTick()` (L1177), `runAutonomyTickInner()` (L1190), `autonomyTickInFlight` (L1128), `autonomyTickSlotAvailable()` (L1836), `autonomyIntervalMs()` (L1851), `startAutonomy()` (L1857).
- Queue/park: `drainQueueOnce()` (L2977); startup arms `startAutonomy()` (L4567) and a startup tick (L4569); restart kill-switch cleared at L4564.

## HTTP endpoints (`/api/autonomy/*`)

- `GET /api/autonomy/budget` — read `AUTONOMY` config (L3457).
- `POST /api/autonomy/budget` — tune thresholds (control scope) (L3464).
- `GET /api/autonomy/status` — usage, refusals, stopped flag, active runs (L3499).
- `POST /api/autonomy/reap` — reap stale goal runs (control) (L3531).
- `POST /api/autonomy/tick` — run one tick (control; 423 if stopped) (L3538).
- `POST /api/autonomy/stop` — arm kill switch (L3546).
- `POST /api/autonomy/start` — disarm kill switch (L3553).

## Behavior

A tick (`runAutonomyTick` → `runAutonomyTickInner`) first resets daily usage, selects a model, and checks budget/queue gates (`autonomyTickAllowed`); if no provider, it parks an `autopilot_tick` item via `workQueue.enqueue` and schedules `drainQueueOnce`. Otherwise it reaps stale runs, reads `agency.state()` (L~1260), partitions tasks into open work / backlog / review lane, and runs the autopilot session. The agent mutates the board over the agency HTTP API with the owner credential. Budget gates (daily steps, hourly ticks, concurrency, token budget) throttle new starts; queued ticks bypass new-start caps but still need a free hourly slot. The kill switch (`.autonomy_stop`) makes `isAutonomyStopped()` true: `/tick` returns 423, `drainQueueOnce` refuses, and `startAutonomy`/ticks are gated; `/start` removes the file.

## Verification (orchestrator this tick)

- `node tools/agency_rules_test.js` => 146 passed, 0 failed
- `node tools/agency_transition_test.js` => 99 passed, 0 failed
- `node tools/project_pipeline_test.js` => 119 passed, 0 failed
- Autonomy code present in `server.js` (grep confirmed): constants, usage state, timer, tick, kill switch, queue/park all located above.
