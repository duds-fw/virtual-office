# Velocity History Across Sprints — Verification Report
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

## Scope
Verified that velocity history is derived per sprint rather than stored, checking `agency.js` `metrics()` around lines 1501–1512, the Sprint 2 retrospective, and the dashboard velocity line in `public/index.html` around lines 1581–1588. No state mutation was examined beyond the documented retrospective snapshot.

## Data model
`metrics(projectId)` computes `velocity` in-memory on every request from the sprint/task store (`agency.js`, lines 1501–1512). It filters sprints by project when `projectId` is supplied, then maps each sprint to:

- `sprintId`, `name`
- `committedPoints`: sum of `points` for every task with `sprintId === s.id`, regardless of status
- `completedPoints`: sum of `points` for tasks in that sprint with `status === 'done'`
- `completedHours`: sum of `estimateHours` for those done tasks

`points` come from `pointsFor(estimateHours)` = `max(1, round(hours / 4))`. There is no persisted `velocity` block — `state/agency.json` holds sprints and tasks only, and metrics are recomputed each call (retrospective, line 3). Hours are derived by the caller because velocity exposes no `committedHours` field (retrospective, line 9).

Across the office project, both sprints are matched: the retrospective records Sprint 1 “Agency Foundation” (`sprint_1`) at 17 committed / 16 completed points (68 h / 64 h) and Sprint 2 “Client Loop & Observability” (`sprint_qgngoo`) at 19 committed / 0 completed points (72 h / 0 h). Sprint 1’s single incomplete unit is the blocked task `task_hkq6yi` (1 pt / 4 h), which still counts in `committedPoints` because the sum ignores status. Sprint 1’s earlier cancellations (12 h / 3 pts) were removed from the tally rather than snapshotted at close.

## UI display
`renderMetrics` in `public/index.html` (lines 1581–1588) narrows the full `metrics.velocity` array to the single entry whose `sprintId` equals `metrics.currentSprint.id`, then renders `Velocity` as `${completedPoints}/${committedPoints}` with subtext “points done”. Thus the dashboard tile shows the current sprint only. The API still returns the complete cross-sprint history, but the dashboard surface does not render Sprint 1 versus Sprint 2 side by side. A Sprint 2 view therefore displays Sprint 2’s `0/19`; Sprint 1’s `16/17` is only visible while Sprint 1 is the current sprint or via direct inspection of `metrics.velocity`.

## Evidence and gaps
Evidence: Sprint 1 and Sprint 2 each appear as distinct entries in `metrics().velocity` because they are filtered by `s.projectId === pid`, and the retrospective independently confirms committed/completed points and hours for both. Gaps: (1) the dashboard tile only surfaces current-sprint velocity, so cross-sprint visibility is not retained in the UI; (2) committed totals are never snapshotted at sprint close, so blocked/cancelled tasks keep mutating the baseline; (3) no `committedHours` is emitted, forcing clients to recompute hours from tasks; (4) `currentSprint` selection and sprint overlap can make the “current” tile ambiguous.