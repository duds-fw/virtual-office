# Live Payload Revision Probe

## Endpoint

`GET /api/agency/state` (`server.js` ~L3810) returns `JSON.stringify(agency.state(localDate()))`
with `Cache-Control: no-cache`. It is the full board snapshot; revision-gated
conditional delivery lives on `/api/opencode/live` (`boardRev` + `wantsBoard`).

## Top-level shape (`agency.state`, `agency.js` ~L3168)

| Key | Source | Notes |
|---|---|---|
| `phases` | `PHASES` | static phase list |
| `gates` | `GATES` | static gate map |
| `escalationPath` | `ESCALATION_PATH` | static |
| `projects` | `d.projects` | project records |
| `sprints` | `d.sprints` | sprint records |
| `tasks` | `d.tasks` | task records |
| `roster` | `workload(today)` | capacity per role |
| `escalations` | `d.escalations` | open + resolved |
| `activity` | `d.activity.slice(0, 50)` | capped slice |
| `metrics` | `metrics(undefined, today)` | aggregated report |
| `standup` | `computeStandup(d)` | derived |

## Board / capacity / metrics / sprint mapping

- **Board**: `projects`, `sprints`, `tasks`, `escalations`, `activity`, plus static `phases`/`gates`/`escalationPath`.
- **Capacity**: `roster` entries carry `loadHours`, `freeHours`, `utilization`, token fields (`tokenToday`, `tokenCapacity`, `tokenUtilization`, `tokenExhausted`), `activeTaskId/Title`, `sessionStatus`.
- **Metrics**: `metrics` (velocity per sprint, `completedPoints`, `completedHours`, `defects`, `defectRate`, `avgLeadTime`, workload-derived utilisation).
- **Sprint**: `sprints` records; `metrics.sprint` is the active/first sprint for the scoped project; `metrics.velocity[]` is per-sprint.

## Summary, not raw dumps (token discipline)

- `activity` is capped at 50 entries (`slice(0, 50)`), not the full journal.
- `metrics` aggregates counts/points/hours; it does not echo task bodies.
- `roster` is a per-role workload summary, not raw session transcripts.
- `escalations` carries open + resolved rows; counts live in `metrics().escalations.open`.
- No session message bodies, no full activity log, no per-task raw dumps beyond the structured records.

## Revision probe checklist

1. `agency.revision()` returns a non-empty string (`agency.js` ~L3148).
2. Two calls with no intervening write agree.
3. A board write (e.g. `createTask`) changes the revision.
4. `server.wantsBoard(rev, rev)` is `false`; `wantsBoard(undefined|''|stale, rev)` is `true`; `wantsBoard(rev, '')` is `true`.
5. `/api/agency/state` always returns the full board (no revision gating); revision gating applies only to `/api/opencode/live`. Confirm by comparing payload keys to the table above — no `sessions`, `tokens`, `savings` top-level keys.<|end|><|start|><|start|>assistant<|channel|>final<|message|>File written: `/home/opencode/virtual-office/docs/live-payload-revision-probe.md`

Summary:
- Documents `/api/agency/state` returning `agency.state(localDate())` with 11 top-level keys.
- Maps board (`projects/sprints/tasks/escalations/activity`), capacity (`roster`), metrics (`metrics`), sprint (`sprints` + `metrics.sprint/velocity`).
- Revision probe checklist (5 items) confirms the payload stays a summary, not raw dumps. Done. Done.<|end|><|start|>tool_calls_section_begin|>assistant to=grep<|channel|>analysis <|constrain|>xml<|message|><rfl:parameter name="path">
/home/opencode/virtual-office/docs/live-payload-revision-probe.md