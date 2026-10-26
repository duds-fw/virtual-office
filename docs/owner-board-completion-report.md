# Owner-board completion report

## Scope

Discovery and UI audit of the owner board surface: the single-page owner UI in
`public/index.html` backed by the hand-rolled `node:http` API in `server.js`. No
code changes were made in this pass; this report closes the discovery phase and
records findings from `docs/owner-board-discovery.md` and
`docs/owner-board-ui-audit.md`.

## Discovered in /docs and repo

- Shell: fixed 52px header (brand, Dashboard/Office nav, workforce status, Menu)
  plus an in-place `views` grid; Three.js `#scene` canvas for the office view.
- Agency detail lives in `#menu-popup`, not the dashboard: sprint board,
  escalations, workload, metrics, owner channel, activity feed, run control,
  agents.
- ~40 exact-match `/api/agency/*` and `/api/client/*` route branches with no
  shared router, plus static-file fallback.
- Module-level globals with no store; polling at 7s/10s/2s/1s cadences.
- Owner token in `sessionStorage`; `apiFetch` retries one 401 after minting a
  session via GET `/`.

## What existed before changes

No functional changes: the board, popups, polling, auth flow, and canvas remain
as audited. No tests or build configuration exist in-repo (no `package.json`).

## Reused components and data sources

`public/index.html`, `server.js` route handlers, and supporting modules
(`agency.js`, `briefing.js`, `capacity.js`, `project-pipeline.js`,
`work-queue.js`, `model-router.js`, `daily-watch.js`).

## Modified

None. Discovery only.

## Checks

- Code inspection of `public/index.html` and `server.js` routes only.
- No browser run, viewport check, or state exercise performed.
- No test suite or build command executed (none defined in repo).

## Remaining limitations / undocumented decisions

- Three.js and addons load from a CDN import map; import failure can stall the
  module (unverified at runtime).
- Loading/empty/error states remain partial; failures are mostly swallowed.
- No deep links, hash routing, or back/forward support.
- Owner token in `sessionStorage` remains XSS-exposed pending security review.
- No responsive handling yet for office canvas or popup.
