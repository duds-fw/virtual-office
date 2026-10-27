# Autonomy → Agency API Integration Spec

Owner: AI Engineer · Task: `task_...` "Wire autonomy to agency API" (Development phase).  
Scope: specification only. No production code was edited, no autonomy loop was run, and `state/` was not touched.

## 1. Scope and overview

The autonomy tick (`runAutonomyTick` / `runAutonomyTickInner` in `server.js`) is the office's unattended
Orchestrator. It does not touch `state/agency.json` directly and it does not call `agency.js`
functions in-process for board work. It reads the board through the Agency HTTP API and writes
through that same API, using the credentials and trust boundary defined in
`docs/design-api-identity.md`. This document pins that contract so the Development-phase
implementation (a scheduled run, a role-scoped client, per-agent identities) can be built without
rediscovering it.

**In scope:** every route the tick and the autonomy server consume; authentication and safe defaults;
the tick's read→mutate sequence; error, retry, kill-switch and budget behaviour; the mapping from
task states onto the board; and the prompt-injection posture.

**Out of scope:** implementing/executing the loop; per-agent identity provisioning
(`tools/agency_credentials.js`); client channel, console, 3D view; `state/agency.json` persistence
(see `agency-state-persistence.md`).

## 2. Agency API endpoints consumed by autonomy

`AUTONOMY` tick goes through the loopback HTTP surface at `http://127.0.0.1:${PORT}` (default
9012, `server.js` `PORT`). All paths are under `/api/`.

### 2.1 Read by the tick model (inside its session)

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/agency/state` | Full board snapshot — tasks, roster, metrics, standup, escalations. |
| PATCH | `/api/agency/task/<TASK_ID>` | Record `{"deliverable":{"kind","summary","ref"}}`. |
| POST | `/api/agency/task/<TASK_ID>/status` | Move through canonical states. |
| POST | `/api/agency/advance` | Walk to next phase; closes at last phase (`{"taskId"}`). |
| POST | `/api/client/decision` | Raise a strategic decision. |

These are the five verbs named `EXACT BOARD COMMANDS` in the tick prompt — no routes are invented,
and a deliverable is written under `OFFICE_ROOT` and committed before the `advance` that closes it.

### 2.2 Read by the autonomy server (between/around ticks)

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/autonomy/status` | Usage, refusal log, stopped flag. |
| GET | `/api/autonomy/budget` | Published limits. |
| GET | `/api/agency/health` | Provider health, stuck agents, queue depth, models. |
| GET | `/api/agency/capacity` | Token plan, quota windows, host resources, model hierarchy. |
| GET | `/api/agency/workload` | Per-agent load/free hours and token state. |
| GET | `/api/agency/metrics` | Delivery metrics. |

### 2.3 Operator / control surface (not called by the tick itself)

| Method | Path | Scope |
|---|---|---|
| POST | `/api/autonomy/tick` | Run one tick on demand. |
| POST | `/api/autonomy/stop` | Engage kill switch (writes `.autonomy_stop`). |
| POST | `/api/autonomy/start` | Disengage kill switch. |
| POST | `/api/autonomy/reap` | Reap stale goal runs. |
| POST / GET | `/api/autonomy/budget` | Adjust or read limits (POST needs `control`). |
| POST | `/api/agency/approve` | Approve a phase gate (`approve` scope). |

## 3. Authentication

`/api/*` always requires a credential. Two forms exist (`server.js` `authenticateRequest`):

- `X-Agency-Token: <principalId>.<secret>` — agent, owner, and automation.
- `Cookie: agency_console=<sid>` — owner's browser console only.

`X-Agency-Token` wins if present; there is no fallback from a bad header to a cookie.

**Autonomy uses the owner token.** The tick sends `X-Agency-Token: owner.$(cat $OWNER_SECRET_FILE)`
on every board call; the secret file is `~/.config/virtual-office/owner.secret` (or
`AGENCY_OWNER_SECRET_FILE`) at mode `0600`, written once at first start. The tick never reads a
console cookie and never prints, writes or logs the secret.

**Scopes of `owner`.** `OWNER_TOKEN_SCOPES = ['board', 'client', 're-pair']`. The owner may read the
board, accept work in review, and raise/answer decisions; it carries neither `control` nor
`approve`. Consequences: board work (status moves, deliverable PATCH, advance, decisions) is
within the owner token; autonomy trigger/stop/start/reap/budget POST needs a control-scoped
principal (`orchestrator_lead` or `devops_sre`) or direct removal of `.autonomy_stop`; and a phase
gate is signed by a provisioned `approve`-scoped agent (UI/UX, Product Owner, NetSec, SOC), since
`owner` is rejected with `403 role_not_approver`.

**Safe defaults / fail-closed.** `HOST` defaults to `127.0.0.1` and console sessions are minted only
on loopback. A missing credential store creates only `owner` (secret printed once). A malformed or
world-readable store makes the server refuse to start. The store is re-read per request, so
revocation/rotation is immediate.

**CORS.** No wildcard. `CORS_ALLOW_LIST` is loopback plus `AGENCY_CORS_ORIGINS`; a foreign `Origin`
is refused 403 before auth. Server-side calls carry no `Origin`.

## 4. Data flow and tick sequence

`runAutonomyTickInner` (after `runAutonomyTick` serializes overlapping calls via
`autonomyTickInFlight`):

1. `resetUsageIfNewDay()`; `recordDailyStandup()` once per local day.
2. `router.selectModel()` — if none can serve, queue `autopilot_tick`, record `no_provider`,
   notify owner, schedule a drain in 2 min.
3. Determine `freeModel`; `autonomyTickAllowed` enforces the hourly cap (all models) and, for paid
   models, claims one daily step.
4. Paid models: `checkTokenBudget()` against 12 M daily global and 1 M per-role; refusal (except
   `fromQueue`) records `daily_token_budget` and notifies the owner.
5. Paid/ticker ticks refuse when active runs ≥ `maxConcurrentRuns` (`max_concurrent`).
6. `reapStaleGoalRuns()` (10 min staleness).
7. Acquire/reuse the pinned autopilot session.
8. `recoverStuckAutopilot()` and `recoverStalledDelegations()`.
9. **Read the board** `agency.state()` → `open_work`, `waiting_work`, `review_lane`, plus roster
   subagent and per-owner load maps.
10. Render the prompt: trusted server instructions; board-derived values only in the untrusted-data
    block, each wrapped in `asData(...)`.
11. Stamp `tickTimestamps`, `lastTickAt`; `saveUsage()`.
12. `opencode session.prompt`; wait up to 90 s for the verdict.
13. Success settles the queued tick, notifies owner, `checkAuthority()`; failure records outcome,
    notifies owner, and (ticker path) enqueues retry.
14. `finally`: release the claimed step if the tick never fired.

Board mutations happen **inside the model session** through the five verbs above. The server never
writes derived board data itself — only usage files (`runs.json`, `usage.json`) and journal entries.

## 5. Error handling, retries, kill switch, and guards

**Serialization.** `autonomyTickInFlight` makes overlapping ticks return
`{ ok:false, reason:'tick_in_flight' }`, since concurrent provider calls read as quota exhaustion.

**Kill switch.** `.autonomy_stop` at server root makes `isAutonomyStopped()` true: `autonomyBudget`
returns `kill_switch`, `/api/autonomy/tick` answers 423, drain stops. Engage via POST stop or by
creating the file; disengage via POST start or deletion.

**Rate guards.** `maxTicksPerHour` 6 rolling over `tickTimestamps` (all models); `maxStepsPerDay`
100 000 paid-model daily claims (free models skip the claim, not the hourly cap); `maxConcurrentRuns`
3. Queued retries wait 5 min, drain ≤3 per pass, and only with a slot left. Stale sessions (10 min)
and stalled delegations (5 min) are interrupted.

**Budget guards.** Daily global 12 M plus per-role 1 M (from `agency.getRoleTokenBudget()`),
measured against autopilot spend in `fetchTokenUsage()`. The tick freezes only when more than one
recorded role is fully exhausted. `assignTask` also refuses an exhausted role, marks its task
`blocked`, records an escalation, and returns `role_token_budget_exhausted`.

**Error handling.** Invalid JSON → 400 `invalid_request`/`invalid_json`. Provider refusal →
`provider_refused`/`provider_quota`, with router outcome, owner notice, and (ticker path) retry
queued. A 401 (`invalid_token`, `unauthorized`, `revoked`) is a fatal configuration defect to surface,
not retry. A 409 status write (`completion_requires_advance`, `self_acceptance_forbidden`,
`invalid_transition`, `gate_pending`, …) is reconciled by re-reading the board. 403
(`scope_denied`, `origin_not_allowed`, `role_not_approver`) is not fixable by the same principal.

**Retry queue.** `workQueue` persists queued items and drains every 2 min, requiring a due item, a
slot, and a selectable model.

## 6. Status mapping to board statuses

Canonical task vocabulary (`agency.js` `STATUSES`, D3 transition table): `backlog`, `ready`,
`in_progress`, `review`, `blocked`, `done`, `cancelled`. Tone mapping is published via
`GET /api/agency/vocabulary`; the office renders pixels, the engine owns the words.

How autonomy moves work:

- `backlog` — unowned; `dispatchBacklog` (every 60 s) staffs eligible roles with capacity. Autonomy
  reports the waiting count and never assigns.
- `ready`/`in_progress` — owned tasks. Autonomy sets `in_progress`, delegates to the owner's
  subagent. An owner at its capacity ceiling is fully booked, not blocked.
- `review` — finished, capacity-held work. Autonomy closes the lane: `done` (accept) or
  `in_progress` (changes); `done` is refused outside review.
- Phase advance — `POST /api/agency/advance` walks phases and gates; in the last phase it needs a
  deliverable (summary, kind, `ref` for `code`) and then sets `done`.
- `blocked` — carries a reason and an escalation; autonomy resolves via
  `POST /api/agency/escalation/<id>/resolve`, leaving status so it can self-heal.
- `cancelled` — `DELETE /api/agency/task/<id>` or the project cancel action.

Gate approval (`Development` gate `design_approval`; `Deployment` gate `security_signoff`) is never
performed by the owner token; it is signed by a provisioned role-holder carrying `approve`.

## 7. Security and abuse considerations

- **Prompt injection.** Board content stays in the untrusted block, rendered via `asData()` (control
  chars stripped, whitespace collapsed, length capped, quotes/backslashes escaped). Instruction-like
  text there is ignored. Deliverable refs are relative to `OFFICE_ROOT`; nothing commits outside it.
- **Identity from token, not body.** `actingRole` derives from `req.agencyCaller.matrixRole`;
  `/api/agency/approve` checks body `role` against the caller's role. No privilege escalation via
  request crafting.
- **No secret in domain state.** Credentials live under 0600/0700 files; `agency.js` never imports
  them and `/api/agency/state` never carries a digest; S13 logs only method/path/principal/status.
- **CORS and cookies.** No wildcard; `agency_console` is `HttpOnly; SameSite=Strict`, loopback only.
  Autonomy uses the bearer token.
- **Containment.** Kill switch, 3-delegation cap, step/token caps and queue throttling; a 401 never
  retries; loop control needs a control-scoped principal.

## 8. Definition of done

- Autonomy's board access is exclusively through the routes in §2, with every call carrying a valid
  credential (`owner` token for board work; a control/approve principal where required).
- No secret material is logged, persisted to `state/agency.json`, or echoed in an error body.
- Board-derived strings use `asData()` in the untrusted block and are labelled as data in the prompt.
- The tick obeys in-flight serialization, kill switch, rate/budget caps, queue retries, and the
  3-delegation cap.
- Status writes use canonical `STATUSES` and D3 transitions, gates, and P7/P8.
- Kill switch, manual tick and budget endpoints are verified on isolated `AGENCY_STATE_DIR`.
- This document is the authoritative Development-phase spec; it changed no code and ran no loop.
