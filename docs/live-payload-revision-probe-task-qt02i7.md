# Live payload revision probe (task_qt02i7)

<!-- office:board-history-record -->

Date: 2026-12-09
Owner: po (Planning)
Task: task_qt02i7

## What was probed

Whether the `/api/opencode/live` payload still carries the pre-D9.3
"scraped delegations" (the live payload revision), and whether the
retirement of that path is in place.

## Evidence

- `server.js:2153` `fetchLiveData()` builds the live payload.
- `server.js:2179-2193` payload fields: `sessions`, `activeRun`, `agency`,
  `tokens`, `savings`, `client`, `autonomy`, `ts`. No `delegations` key.
- grep `delegations:` in `server.js`: 0 matches.
- `public/`: no `liveDelegations`, `fetchSessionMessages`,
  `extractDelegations`, or `mergeDelegations` references (grep 0).
- `tools/activity_journal_test.js:153-156`: AC4 asserts both removals.
- `docs/agency-decisions.md:479-495`: D9.3 retires the scraped-transcript path.
- `activity-journal.js:54` `append()` is the replacement write path.

## Finding

The live payload has already been revised: scraped delegations are absent and
activity is served via the append-only journal (`GET /api/agency/activity`).
No residual references remain in `server.js` or `public/`.

## Recommendation / next action

No code change required. Keep `activity_journal_test.js` AC4 as the
regression guard. If delegation data is needed in the live payload later, source
it from `agency.state()` or the journal, never from transcript scraping.