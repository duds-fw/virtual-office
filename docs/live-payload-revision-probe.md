# Live payload revision probe

## Purpose
Probe the live board payload and task write routes so a client (console or agent) can confirm shape, revision gating, and accepted status transitions without changing production state. Run against an isolated office (own state dir/port/secret) only.

## What to check

State (`GET /api/agency/state`): top-level keys only:
`phases, gates, escalationPath, projects, sprints, tasks, roster, escalations, activity, metrics, standup`. `activity` capped at 50; `roster` is workload summary; no `sessions`/`tokens`/`savings`. `Cache-Control: no-cache`. Revision gating lives on `/api/opencode/live` (`boardRev` + `?board=`), not here.

Task update (`PATCH /api/agency/task/:id`): body may include `title, description, estimateHours, projectId, sprintId, phase, role, status, reason, deliverable, attachments, acceptanceStatus, trelloCardId, trelloBoardId, slackChannel`. `deliverable` object: `{ kind, summary, ref, url? }` (code needs non-empty `ref` = commit SHA). `attachments`: array of `{ kind, name, summary }`. Returns `{ ok, task }` or `{ ok:false, reason, errors? }`.

Task status (`POST /api/agency/task/:id/status`): body `{ status, reason? }`. `status` in `backlog, ready, in_progress, review, blocked, done, cancelled`. Returns `{ ok, task }`.

Revision: `agency.revision()` non-empty string; stable across no-write calls; changes after a board write; `server.wantsBoard(clientRev, serverRev)` false only when equal.

## Manual probe checklist (text only, do not run against live office)
```
curl -s -H "X-Agency-Token: owner.$(cat state/owner.secret)" http://127.0.0.1:PORT/api/agency/state | jq 'keys'
curl -s -X PATCH -H "X-Agency-Token: owner.$(cat state/owner.secret)" -H "Content-Type: application/json" \
  -d '{"title":"probe","deliverable":{"kind":"doc","summary":"x","ref":"abc123"}}' \
  http://127.0.0.1:PORT/api/agency/task/TASK_ID
curl -s -X POST -H "X-Agency-Token: owner.$(cat state/owner.secret)" -H "Content-Type: application/json" \
  -d '{"status":"in_progress","reason":"probe"}' http://127.0.0.1:PORT/api/agency/task/TASK_ID/status
curl -s "http://127.0.0.1:PORT/api/opencode/live?board=REV" -H "X-Agency-Token: owner.$(cat state/owner.secret)"
```

## Risks
- Running against the live office mutates real board state and spend; always isolate via `AGENCY_STATE_DIR`.
- Status transitions are gated by role/caller; a probe with the wrong token returns 403/409, not a shape error.
- A `code` deliverable with bad/missing ref is refused (`missing_deliverable_ref`); commit SHA must resolve.
- Revision includes token-spend day/hour, so it changes hourly even with no writes.