# Owner-board UI audit

Scope: `public/index.html` (2025 lines, single page) and `server.js` routes under `/api/agency/*` and `/api/client/*`.

## Layout

- Shell: fixed 52px header (brand, Dashboard/Office nav, workforce status, Menu) plus a `views` grid toggled in place.
- Dashboard view: scrollable capacity monitor, 3-column grid collapsing to 2 at 1080px and 1 at 680px.
- Office view: full-height Three.js canvas with orbit/zoom; overlaid phase/throughput stats.
- Agency detail lives in the `#menu-popup`, not the dashboard: sprint board, escalations, workload, metrics, owner channel, activity.
- Styling is hand-written CSS variables, glass panels, backdrop blur; no UI framework. Some smaller text (8-11px) readability risk.

## Routing

- No URL routing: `currentView` toggles `is-hidden` only. No hash/history, deep links, refresh state, or back/forward support.
- Server: many exact-match `/api/agency/*` and `/api/client/*` handlers (~40), plus static-file fallback. No shared router; each route is a manual `pathname ===` branch.

## State

- Module-level globals (`liveAgency`, `liveConnected`, `liveTokens`, …); render functions read globals, no store.
- Polling cadence: OpenCode live every 7s, capacity every 10s, assignment every 2s, clock every 1s.
- Auth: owner token in `sessionStorage`; `apiFetch` retries one 401 after minting a session via GET `/`; keygate modal on failure.
- Agency state arrives via `/api/opencode/live` and drives popup panels; capacity via `/api/agency/capacity`.

## Gaps

- Loading/empty/error states are partial: board shows "Loading agency data…", capacity has stale/error banner, but workload/metrics/escalations rely on muted notes.
- Sync failures are mostly swallowed; user-facing feedback is workforce "offline".
- No retry/backoff or pause beyond visibility; intervals stay fixed.
- Responsive handling focuses on dashboard; office canvas and popup are largely desktop-oriented.

## Risks

- Three.js and addons load from a CDN import map; import failure can prevent the whole module from running.
- Front/back repeated render loops and 2s task generation can compound on slow tabs.
- Owner token in `sessionStorage` is exposed to any XSS on the page.
- Route proliferation increases chance of drift between UI callers and server paths.
- 3D canvas controls have limited keyboard accessibility.
### Verification

Audit by code inspection only; no browser run or state exercise performed in this pass.