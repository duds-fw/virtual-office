# Live payload revision probe
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

## Purpose
Probe the live agency state payload shape and any revision/drift signals by reading the serving code paths (no live HTTP call).

- Task: `task_qt02i7` "Live payload revision probe" (owner: po, phase: Planning)
- Date: 2026-12-07
- Scope: read-only code inspection of the `/api/agency/state` handler and state builder

## Serving path (code-verified)

- `server.js` L2582-L2585: `GET /api/agency/state` returns `200 application/json; charset=utf-8` with `Cache-Control: no-cache` and body `JSON.stringify(agency.state())`.
- `agency.js` L1603-L1624: `state()` loads current data (`load()`), derives escalation levels in memory only (comment: "A read never writes (F-17)"), then returns the payload object.

## Observed top-level payload fields (from `agency.state()`)

Source: `agency.js` L1607-L1623.

| Field | Source / note |
|---|---|
| `phases` | `PHASES` constant |
| `gates` | `GATES` constant |
| `escalationPath` | `ESCALATION_PATH` constant |
| `projects` | `d.projects` |
| `sprints` | `d.sprints` |
| `tasks` | `d.tasks` |
| `roster` | `workload()` (computed; `agency.js` L484) |
| `escalations` | `d.escalations` (open AND resolved; comment notes UI renders resolved rows) |
| `activity` | `d.activity.slice(0, 50)` (most recent 50) |
| `metrics` | `metrics()` (computed; `agency.js` L1467) |
| `standup` | `computeStandup(d)` (computed; `agency.js` L1395) |

No other top-level fields are returned by `state()`.

## Revision / drift signals

- No payload revision, version, ETag, sequence number, or timestamp field is present in the `state()` return shape (`agency.js` L1603-L1624).
- No `revision`/`stateVersion`/`payloadVersion` identifier found in `agency.js` or `server.js` state-serving path (grep for revision/version tokens).
- `Cache-Control: no-cache` is set on the response (`server.js` L2583), but this is HTTP caching control, not a payload revision marker.
- "Drift" appears only in unrelated code comments: `agency.js` L98 (budget constant copy drift note) and L1197 (phase-constant drift note); `server.js` L480 (unrelated copy/drift note). None define a payload revision mechanism.
- Read path is explicitly non-mutating for standup/derivation (`agency.js` L1605-L1606, `server.js` L2594).

## Probe result

- Verified by reading serving code paths: `server.js` GET `/api/agency/state` handler (L2582-L2585) and `agency.js` `state()` builder (L1603-L1624), plus supporting function locations (`workload` L484, `computeStandup` L1395, `metrics` L1467).
- Observed shape is a single JSON object with 11 top-level fields: `phases`, `gates`, `escalationPath`, `projects`, `sprints`, `tasks`, `roster`, `escalations`, `activity`, `metrics`, `standup`.
- No live HTTP call was performed by this subagent. No runtime payload sample, response size, or live revision value was observed.
- Gap: actual deployed/runtime payload may differ if running code differs from this workspace copy; no revision token exists to detect drift between reads.
