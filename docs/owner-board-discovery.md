# Owner Board Discovery

## Purpose

This document is the discovery brief for the owner board surface of the Virtual Office: the single-page owner UI in `public/index.html` (2025 lines) backed by the hand-rolled `node:http` API in `server.js`. It captures the components, files, routes, state cadence, and a prioritized list of visualization gaps so a follow-up build can target them without re-auditing. Scope is discovery only; no code changes.

## Components and files

- Shell (`public/index.html`): fixed 52px header (brand, Dashboard/Office nav, workforce status, Menu) plus a `views` grid toggled in place. Styles are hand-written CSS variables, glass panels, backdrop blur; no UI framework. Three.js canvas lives in `#scene` for the office view.
- Dashboard view: scrollable capacity monitor plus 3-column grid (collapses to 2 at 1080px, 1 at 680px). Capacity widgets: `#capGrid`, `#capHealth`, `#capHierarchy`, `#capHost`, `#capPlan`, `#capPlanNote`, `#capPressure`, `#capQuota`, `#capQuotaNote`, `#capServing`, `#capUpdated`.
- Office view: full-height Three.js canvas with orbit/zoom; overlaid `#phase` and `#throughput` stats.
- Agency detail is hosted in `#menu-popup`, not the dashboard: sprint board (`#popup-board`), escalations (`#popup-escalations` count `#popup-escalation-count`), workload (`#popup-workload`), metrics (`#popup-metrics`), owner channel (`#popup-client`, `#popup-client-state`), activity feed (`#popup-feed`), run control (`#popup-run`), agents (`#popup-agents`, `#popup-team-count`).
- Supporting modules: `agency.js` (pipeline/roles), `briefing.js`, `capacity.js`, `project-pipeline.js`, `work-queue.js`, `model-router.js`, `daily-watch.js`, `server.js` (routing + static fallback). Auth uses owner token in `sessionStorage` minted via GET `/`.
- Known fragile dependency: Three.js and addons load from a CDN import map; import failure can stall the whole module. 8-11px text is a readability risk.

## Server routes

Exact-match handlers, ~40 branches, no shared router.

Agency (`/api/agency/*`): activity, advance, approve, assign, capacity, decisions, health, lessons, metrics, models, project, projects, savings, sprint, standup, state, task, timeline, tokens, vocabulary, workload.

Client (`/api/client/*`): decision, notify, report, setup, status.

Live/OpenCode: `/api/opencode/live`. Orchestration: `/api/orchestrate/goal`, `/api/orchestrate/runs`. Autonomy: budget, reap, start, status, stop, tick.

## State cadence

- Module-level globals (`liveAgency`, `liveConnected`, `liveTokens`, ...); render functions read globals; no store.
- Polling: OpenCode live every 7s; capacity every 10s; assignment every 2s; clock every 1s.
- Auth: owner token in `sessionStorage`; `apiFetch` retries one 401 after minting a session via GET `/`; keygate modal (`#keygate`) on failure.
- Agency state arrives via `/api/opencode/live` and drives popup panels; capacity via `/api/agency/capacity`.
- No URL routing: `currentView` toggles `is-hidden` only; no hash/history, deep links, refresh state, or back/forward.

## Prioritized visualization gaps

P1. Loading/empty/error states partial: board shows "Loading agency data...", capacity has stale/error banner, but workload/metrics/escalations rely on muted notes. Add explicit skeletons and empty states.

P2. Sync failures mostly swallowed; only workforce "offline" surfaces. Add retry with backoff and a user-facing failure banner; pause intervals on hidden tabs.

P3. No responsive handling for office canvas and popup (desktop-oriented). Add breakpoints and a mobile-safe popup.

P4. No deep links/back-forward/refresh state. Introduce hash-based routing for views and popup focus.

P5. Route proliferation and drift risk between UI callers and server paths. Add a small shared route table or names.

P6. Render loops: front/back repeated renders and 2s task generation compound on slow tabs. Batch/debounce renders and gate on visibility.

P7. Accessibility: 3D canvas controls have limited keyboard support; token in `sessionStorage` exposed to XSS. Move token to httpOnly where feasible and add keyboard paths.

## Verification

Discovery by code inspection plus the prior owner-board UI audit; no browser run or state exercise in this pass.
