# Autonomy ↔ Agency API wiring

Autonomy in `server.js` does not crawl the board over HTTP. Each tick reads the agency board in-process through `agency.state()`, packs a slice of it into the autopilot prompt, and lets the OpenCode autopilot session mutate the board through the same `/api/agency/*` routes a human uses. The wiring is split between two "entry" surfaces: goal orchestration (`/api/orchestrate/goal`) and the scheduled `/api/autonomy/tick`.

## Endpoints involved

| Method | Path | Role in the wiring |
|---|---|---|
| POST | `/api/orchestrate/goal` | Starts a strict-delegation goal run: prompts the active session with the role→subagent matrix. |
| GET  | `/api/orchestrate/runs` | Returns `goalRuns` (≤50) plus `projects`. |
| POST | `/api/autonomy/tick` | Runs one autonomous tick (scope `control`, or stop/start) |
| POST | `/api/autonomy/stop`, `/start` | Kill-file toggle |
| POST | `/api/autonomy/reap` | Reaps stale goal runs |
| GET  | `/api/autonomy/status`, `/budget` | Budget/usage read; `POST /api/autonomy/budget` mutates limits |
| GET  | `/api/agency/state` | Board snapshot read by the autopilot and the tick |
| POST | `/api/agency/task/:id/status` | Step/status transitions (`in_progress`, `review`, `done` accept) |
| PATCH| `/api/agency/task/:id` | Deliverable write |
| POST | `/api/agency/advance` | Phase advance with deliverable |

Source: `/root/server.js` lines 2242–2424 (orchestration/autonomy block), 2582–2654 (agency task routes).

## Autonomy goal orchestration

`POST /api/orchestrate/goal` (`server.js:2242-2316`) accepts `goal`/`title` + `description`. It requires the `control` scope unless the caller is `owner`/`console` kind. It builds a prompt containing a fixed ordered role matrix mapped to OpenCode subagents (`plan`, `build`, `tester`, security auditor, `devops`, `documenter`, `general`), wraps the caller-supplied goal/description in `=== BEGIN/END UNTRUSTED DATA ===` with an ignore-instructions instruction, sends it to the active session (`ACTIVE_SESSION_ID`), records a `runID` in the persisted `goalRuns` list (`state/runs.json`), and returns `{ ok, runID, sessionID }`. `GET /api/orchestrate/runs` exposes those runs plus projects.

## The tick loop and the board

`runAutonomyTickInner` (`server.js:928`) selects a model via `router.selectModel()`, applies step/token/concurrency budgets, reaps stale runs, then reads the board once:

```js
const board = agency.state();                 // server.js:1019
const openWork = (board.tasks || []).filter(t => t.status === 'ready' || t.status === 'in_progress');
const waitingWork = (board.tasks || []).filter(t => t.status === 'backlog');
const reviewLane = (board.tasks || []).filter(t => t.status === 'review');
const subagentOf = new Map((board.roster || []).map(a => [a.id, a.subagent || 'n/a']));
const ownerLoadOf = new Map((board.roster || []).map(a => [a.id, `${a.loadHours}/${a.capacityHours}`]));
```

`agency.state()` (`agency.js:1603`) loads and derives in memory (metrics, standup, escalations) without writing, so a read never persists. The tick embeds these slices plus metrics/standup/lessons into `tickPrompt`, along with exact curl commands that carry `X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)` to the loopback API. Delegation therefore happens inside the OpenCode session, which calls back `/api/agency/*` with the owner credential.

## Risks and limits

- **Credential in prompt**: the prompt names the 0600 `OWNER_SECRET_FILE` path and asks the autopilot to read it via `$(cat …)`; the value is never printed, but any file read by the session exposes it to that process. Default bind is loopback only (`HOST 127.0.0.1`, `PORT 9012`).
- **Prompt injection**: mitigated by the untrusted-data fence and explicit ignore rule; board strings flow through `asData()`.
- **State ownership**: `state/agency.json` is server-owned; the note and any verifier must not edit it while the server runs.
- **Single in-flight tick** guard plus claim/release of the step counter prevent double-billing if a tick never fires.
- **Review-lane starvation**: finished work holds capacity until an acceptor closes it; the tick is instructed to close the lane before delegating.
- **Terminal-state rules**: `done` is refused except via advance (last phase) or accepting from `review`, so the autopilot cannot shortcut closure.
- Verification here is static inspection of `/root/server.js` and `/root/agency.js`; no live smoke calls were made.

Produced for task_nmlfzh.>