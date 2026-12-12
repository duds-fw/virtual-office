# Live payload revision probe

## What it is

The console polls `GET /api/opencode/live` every 7s for the office's live
state. The board (tasks, roster, sprints, projects, metrics) is most of that
payload and changes rarely, so the office sends it only when the caller's
revision is stale. The "revision probe" is that conditional: the caller names
the revision it holds via `?board=<rev>` and the server decides whether to
include `agency` (the board) in the response.

## Where it lives

- `agency.js:3148` `revision()` — computes the board fingerprint.
- `server.js:3154` `wantsBoard(requestedRev, currentRev)` — inclusion gate.
- `server.js:3236` `fetchLiveData(requestedRev)` — assembles payload; includes
  `data.agency = agency.state(...)` only when `wantsBoard` is true.
- `server.js:3321` route `GET /api/opencode/live`.
- `public/app.js:334` `syncLive()` — client sends `state.boardRev` as `board`.
- `public/app.js:137-139` `state.boardRev` holds the last received revision.

## Observed contract

- Query param `board` is optional. Omitted/empty → server always sends board.
- `revision()` fingerprint = `boardFileStat(size.mtimeMs) | roleTokenUsage day |
  roleTokenUsage byRole | current hour`. Empty board file → revision `'none|...'`
  (never matches), so a reader is always given the board.
- `wantsBoard` returns true when `currentRev` is falsy (office cannot vouch),
  when `requestedRev` is falsy (caller holds none), or when they differ.
- Response always carries `boardRev` (current revision) and `ts`; `agency` only
  when the board was sent. Slow parts (sessions, tokens, savings) cached 60s;
  fast parts (client, autonomy, activeRun) cached 4s.
- Client stores `state.boardRev = data.boardRev` and replaces `state.board` only
  when `data.agency` present.

## Verification note

With a matching `board` rev, response has no `agency` key and `boardRev` echoes
the request; with a stale or missing rev, `agency` is present. Confirmed by
reading `wantsBoard` and `syncLive` above. No runtime probe run (file-only).