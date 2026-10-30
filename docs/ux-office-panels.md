# Office Board & Workload Panels — UX Spec

Status: design · Owner: ui_ux_designer · Task: task_oo0yw7 · Date: 2026-10-31

## 1. Layout regions

The console ships a two-region shell (`grid-template-rows: 52px 1fr`, `.app` in `public/index.html`). The top region is a header (brand + meta + view switch: Dashboard/Office). The working region holds popups positioned `fixed; top:60px; right:12px; width:320px; max-height:80vh` (`.popup`, z-index 100, backdrop blur), each scrollable internally. Board and workload are two of these popups (`#popup-board`, `#popup-workload`), stacked with `margin-bottom:8px`. Tokens: `--bg`, `--panel`, `--border`, `--text`, `--muted`, `--accent`, `--ok`, `--warn`, `--danger`. Type scale: phase labels 10px uppercase, titles 10px, meta 10px, panel headers 11px uppercase muted. No new tokens or grid changes are introduced; the spec reuses the existing popup container.

## 2. Board panel (`#popup-board`)

Header `.board-head`: sprint name (`.sprint`, 10px bold text, ellipsis) + days remaining (`.days`, muted). If no sprint: `No active sprint`. Body:
- Loading (no agency object): `.muted-note` "Loading agency data…", header sprint "No active sprint", no lanes.
- Empty sprint: `.muted-note` "No tasks in this sprint".
- Error: keep last good lanes, append muted "Agency data unavailable".

Phases render as `.board-phase` labels (accent, uppercase) in engine order (Planning → Analysis → Design → Development → Review → Deployment → Operations); unknown phases fall into trailing "Unassigned" lane; empty phases omitted. Each task: `.task` row with `.t-head` (`.t-title` 10px + `pill pill-{tone}` status from `toneFor`), then `.t-meta` (owner name via roster lookup or "Unassigned", `Nh`, `N pts`), then optional `.t-blocked` danger line for `blockedReason`. Gate/acceptance metadata are chips attached to the task (see §5).

Data binding: `agency.metrics.currentSprint` (name, daysRemaining, id), `agency.tasks` filtered by `t.sprintId === sprint.id`, `agency.roster` for owner names, `agency.phases` for order. Task fields: `id`, `projectId`, `sprintId`, `title`, `phase`, `status`, `ownerId`, `estimateHours`, `points`, `blockedReason`, `gates`, `deliverable`, `acceptanceStatus`, timestamps.

## 3. Workload / capacity panel (`#popup-workload`)

Header `.wl-top`: "Overall utilization `<b>`percent`</b>`" from `metrics.utilization.percent` via `pctOf`. Body one row per roster member, sorted busiest first (by `utilization`):
- `.wl-row` → `.wl-line`: `.wl-name` (name/id, ellipsis), `.wl-load` (`loadHours/capacityHours h`), and `.wl-flag` "over" (danger, uppercase) only when `utilization >= 1`.
- `.wl-bar` with `.wl-fill` (accent; `.wl-fill over` danger) width clamped 0–100%.
- Role/title line and free hours (`capacityHours − loadHours`) shown in a secondary `.t-meta`-style span; utilization percent as a muted tail.
- Cross-project contention: secondary line with project id + task count when ≥2 projects contribute to the role; render via native `<details>`/`<summary>` to stay keyboard-reachable.

Semantics: committed load = tasks in `ready`/`in_progress`/`review` across all projects; `blocked` tasks count toward `blockedHours` and queue pressure but not committed load. Overloaded classification `>=100%` (`.wl-flag` + danger fill); warning band 80–99% uses `--warn` on the bar fill (`.wl-fill.warn` already exists). Empty roster: `.muted-note` "No roster data" (or "…for this filter"). Loading: header "Overall utilization —", body "Loading agency data…". Error: keep rows, append "Workload data unavailable".

Task/roster bindings: roster member `id`, `name`, `title`, `matrixRole`, `capacityHours`, `loadHours`, `freeHours`, `utilization`, `blockedHours`, `status`, plus project-contribution list for contention.

## 4. Review lane

Tasks with `status === 'review'` remain in the Review phase lane (capacity-consuming) and carry an acceptance chip: `acceptanceStatus` ∈ {`pending`, `accepted`, `changes_requested`}, rendered as a `pill` in the accent/warn/ok tones. The board links to the project's acceptance checklist surface rather than inlining it; per-task verdicts appear as chips only. Gate chips (`design_approval`, `security_signoff`) sit beside the status pill: `pending` outlined (warning) and `approved` filled with approver role + timestamp on hover/secondary line; a pending gate on the entry-protected phase shows required approver roles in the chip's accessible name and keeps the task non-advanceable. Approval stays display-only for ineligible roles (`disabled` button + explanatory `title`).

## 5. Backlog

Tasks in `backlog` status (and phases not yet started) are included in the phase grouping when `scoped` returns them. The board does not split a separate backlog column by default; backlog items render under their `phase` with a muted `pill-muted` status. A sprint with zero backlog tasks shows no change beyond empty-phase omission. Backlog ownership/estimate/points bind to the same task fields as §2.

## 6. Interactions

- Project scoping: board filters `tasks` by `sprintId` of the selected sprint; workload is role-global and never filtered by project. Switching project/sprint re-renders the board header + lanes without touching workload utilization.
- Expand/collapse contention uses native `<details>`/`<summary>` with `aria-expanded`.
- Busy approvals expose status via `role="status"` and disable the trigger (`disabled` + "…" label), mirroring the existing escalation resolve flow.
- All dynamic text passes through `esc()`; DOM nodes via `el()` (textContent), no innerHTML for user content beyond trusted templates.

## 7. Responsive / overflow

Popups remain `.popup` 320px / `max-height:80vh` with internal scroll. At ≈360px viewport, popups constrain via the existing `calc(100vw - 32px)` keygate pattern; task title wraps at 10px with `line-height:1.3` (`.t-title`); no horizontal overflow beyond intended. At ≥1280px board/workload stay 320px popups—no assumption of a wider container; widening is a revisit trigger. Panels must not overlap the keygate on unlock.

## 8. Acceptance checklist

- [ ] `#popup-board`, `#popup-workload` render roots and headers present after settle.
- [ ] Project scoping verified: change project/filter, confirm task IDs and sprint header change while workload utilization stays role-global.
- [ ] All six statuses (`backlog`, `ready`, `in_progress`, `review`, `blocked`, `done`) appear as `pill pill-{tone}` text.
- [ ] Gate chips show `pending`/`approved` with approver + timestamp; ineligible approval button disabled.
- [ ] Blocked tasks show `.t-blocked` reason; `blockedHours` surfaced.
- [ ] States exercised: loading, empty sprint, no active sprint, empty roster, populated, error (record which were not exercised).
- [ ] Browser console clean (no `console.error`); Playwright MCP run required, not API assertions alone.
- [ ] Layout checked at ≈360px and ≥1280px; no unintended horizontal scroll.

Produced for task_oo0yw7.