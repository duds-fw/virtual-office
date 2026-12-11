# Design: Office Board & Workload Panels (FOUNDRY console)

<!-- office:board-history-record -->

**Task:** `task_an7ckq` — Design office board & workload panels (Design, UX).  
**Status:** Design document (finished).  
**Scope:** Console UI in `public/` (served by the office). This document specifies information architecture, panel layouts, components, data fields, interactions, and accessibility/responsive notes for the **Office Board** and **Workload & Resources** panels (and their relationship to the **Escalations** panel already present). It is based on the current implementation in `public/index.html`, `public/app.js`, and `public/model.js`.

---

## 1) Context and goals

- **Primary surfaces (today):** The **Organization** screen (`screenOrganization()` in `app.js`) composes:
  - **Office Board** (`renderBoard`)
  - **Workload & Resources** (`renderWorkload`)
  - **Leadership + Escalations** (two-column grid) + Orchestrator form + Standup
  - Analytics is a separate screen (`screenAnalytics`) with metrics; not the focus of this design except shared vocabulary.
- **Goal of this design:** Make the Board and Workload panels production-clear for an operator: what is happening now, what is blocked, who is loaded, and how project/sprint context frames work—without implying capabilities the API does not yet expose.
- **Non-goals (unless noted):** No new backend endpoints are specified here; interactions describe desired behavior and how they map to existing `GET /api/agency/state` / `metrics` shape where known.

---

## 2) Information architecture (IA)

### 2.1 Where panels live

- **Route/screen:** Organization (default/primary operational view).  
- **Order (desktop, current):**
  1. Office Board (full-width panel)
  2. Workload & Resources (full-width panel)
  3. Grid: Leadership (left) | Escalations (right)
  4. Orchestrator section
  5. Standup section (when present)

### 2.2 Panel hierarchy and naming

| Panel | Heading | Role |
|---|---|---|
| Office Board | “Office Board” (`#fdBoardTitle`) | Task-centric queue: open work prioritized by status rank, then created time; closed tasks collapsible |
| Workload & Resources | “Workload & Resources” (`#fdWorkloadTitle`) | People-centric capacity and token/session signals (non-managers); grouped by department |
| Escalations | “Escalations” (`#fdEscalationsTitle`) | Block/age/outcome visibility; complements Board “blocked” chips but is the authority view for escalation records |

**Design note:** Keep “Office Board” as the task list of record for the Organization screen; do not duplicate full task tables in Workload except “now: …” pointers.

---

## 3) Office Board panel

### 3.1 Layout (desktop)

- **Container:** `.fd-panel` with header row: title + count badge (number of **open** tasks shown in the list body context: `open.length` in header count in current code shows open count in the badge).
- **Subheader/meta line** (below stale note when shown): space-separated segments, e.g.  
  `Project name · Sprint name · Xd left · N in flight · M blocked`  
  (from `metrics.project`, `metrics.currentSprint`, computed in-flight/blocked from rendered sets).
- **Body:**
  - If no data / loading: empty state copy (“The office has not answered yet.” or malformed note).
  - **Open task list:** vertical stack of rows (`.fd-board`). Each row is a compact card/row with:
    - Phase pill/badge on the left: `.fd-board-phase.is-*` (phase class)
    - Main column: title (truncated), facts line: `status · Xh · Ypt · ownerName`
    - Optional subline (danger): blocked reason (truncated) when blocked
    - Right-side chips/badges: gate warning, due date, acceptance badges, deliverable indicator, escalation age when blocked+escalation exists
    - Status pill at far right
  - **Closed tasks:** toggle button `data-board-toggle` (e.g. “Closed tasks (N)”), expands `.fd-board-closed-list` with simplified rows.

### 3.2 Layout (tablet / narrow desktop)

- Allow row content to wrap: chips may flow under the main block; preserve phase badge visibility.
- Meta line wraps naturally; avoid horizontal scrolling for primary content.

### 3.3 Layout (mobile)

- Stack row internals vertically: phase + title/facts + chips + status.
- Touch targets: minimum ~44px height for toggle and any future clickable rows.
- Closed list remains collapsed by default.

### 3.4 Components (Office Board)

| Component | Description | Current behavior |
|---|---|---|
| Panel header | Title + open count | `open.length` in badge |
| Stale note | Warning if data stale (shared helper) | Conditional |
| Project/sprint/meta strip | Text line | Project goal tooltip on name |
| Task row | Phase, title, facts, chips, status | See fields below |
| Gate chip | Shield + gate label | Shown if gate exists for phase and not approved |
| Due chip | Muted pill with date label | `t.dueAt` |
| Acceptance chips | `accepted` (ok) or `changes_requested` (danger) | From `t.acceptanceStatus` |
| Deliverable chip | Cyan check icon pill | Present if `t.deliverable` truthy |
| Blocked escalation chip | Age + “blocked” | When blocked status and matching open escalation by `taskId` |
| Blocked reason | Red subline | `t.blockedReason`, truncated |
| Status pill | Tone by `statusTones` | Right-aligned |
| Closed toggle + list | Disclosure | `aria-expanded` toggled by JS |

### 3.5 Data fields (per task row)

From `model.js` / `app.js` consumption of `state.board.tasks` (and related):

- **Identity/display:** `id`, `title`, `phase`, `status`
- **Sizing:** `estimateHours`, `points`
- **Assignment:** `ownerId` → resolved to agent name via `agentById`
- **Timing:** `dueAt`, `createdAt` (used for sort)
- **Gates:** `gates` map + phase gate definition from vocab/constants
- **Review/acceptance:** `acceptanceStatus` (`accepted` | `changes_requested` | other)
- **Delivery:** `deliverable` (presence)
- **Blocking:** status in `blockedStatuses`; `blockedReason`; correlated `openEscalations[].taskId`, `blockedSince`

**Project/sprint context (header):** `metrics.project` (name, goal), `metrics.currentSprint` (name, daysRemaining).

### 3.6 Interactions (Office Board)

- **Default sort:** by status rank (`boardStatusRank`), then `createdAt` ascending (oldest first among same rank) — preserves operational queue feel.
- **Closed disclosure:** click `data-board-toggle` toggles `hidden` on closed list and `aria-expanded`.
- **Hover/title:** full title in `title` attribute (truncated in UI).
- **No drag-and-drop implied** in current UI; any future reordering must go through API (out of scope here).
- **Recommended additions (design-only):**
  - Optional filter by phase/status (client-side) when task count grows; must not hide data needed for compliance views without an explicit “show all”.
  - Click row to open a **task detail drawer/modal** (future): show full description, deliverable ref, gate state, escalation link — requires API/support confirmation.

### 3.7 States

- **Loading:** “The office has not answered yet.” with `aria-busy="true"` on body.
- **Malformed payload:** “Office board unavailable — agency payload malformed.” (red note).
- **Empty open list:** “No open tasks on the board.” Closed section still shown if any closed exist.
- **Blocked emphasis:** red subline for reason; optional stronger row affordance if design system allows (current: text + chips).

---

## 4) Workload & Resources panel

### 4.1 Layout (desktop)

- **Container:** `.fd-panel`, title “Workload & Resources”, count = number of **non-manager** agents shown.
- **Summary line:** `X h of Y h (Z%) · N over capacity` or “none over capacity”.
- **Body:** grouped by department (`.fd-wl-dept`) in order from `state.vocab.departments` when present, then others alphabetically. Within group, agents sorted by utilization desc, then name asc.
- **Agent row (`.fd-wl-row`):** icon + name/title/status block + load meter + numeric load line + token dot + “now” task line.

### 4.2 Layout (tablet)

- Meter and numeric line may stack under identity; token dot remains visible.

### 4.3 Layout (mobile)

- Each row becomes a stacked block: identity row, then load bar+text, then token + current task on a second line if needed.
- Department headers remain sticky optional (not specified today); if added, must respect reduced motion.

### 4.4 Components (Workload & Resources)

| Component | Description |
|---|---|
| Department header | `.fd-wl-dept`, label from `department` or “Unassigned” |
| Agent identity | Icon (category), name, subline: `title or matrixRole · status` |
| Load meter | `.fd-meter` with tone from `capacityTone(load, cap)`; width from `pct(load/cap)` |
| Load text | `L h of C h (pct%)` or `— capacity n/a` |
| Token indicator | `.fd-wl-token` with tone: red if exhausted, amber if ≥80% utilization, else green; title shows `tokenToday / tokenCapacity` (or `—`) |
| Current task | “now: …” trimmed or “no task” (`a.currentTask`) |

### 4.5 Data fields (per agent, non-manager)

- `id`, `name`, `title`, `matrixRole`, `department`, `status`, `manager`
- `loadHours`, `capacityHours` (utilization bar and text)
- `tokenToday`, `tokenCapacity`, `tokenExhausted`, `tokenUtilization`
- `currentTask` (display string)
- Category/icon: `category`, `categoryIcon` mapping via model/app helpers

**Roster note:** `state.board.roster` may be validated; if malformed array expected in that path, panel shows “Workload unavailable — agency payload malformed.” (mirrors Board behavior pattern).

### 4.6 Interactions (Workload & Resources)

- **Read-only** in current UI (no inline assignment controls shown here).
- **Recommended additions (design-only):**
  - Click agent row to filter/highlight related Board tasks by `ownerId` (client-side), with clear “clear filter” affordance.
  - Tooltip or expandable detail for token policy (read-only explanation), since dots are compact.
  - Link to Escalations filtered by assignee context is optional and only if data model supports it.

### 4.7 States

- Loading: same placeholder as Board.
- Empty: “No agents registered.” (no non-managers).
- Over-capacity summary: emphasizes count `N over capacity` in red styling when > 0 (`.fd-wl-over`).

---

## 5) Relationship to Escalations panel (context)

- **Office Board** shows blocked chips and escalation age per task when correlated; **Escalations** lists open records (level, owner, age, reason) and resolved list.  
- **Design rule:** Do not remove escalation detail from Board rows; Board is “where work is,” Escalations is “why work is stuck at org level.” Avoid contradictory counts by deriving “blocked” in Board from the same status model the API provides.

---

## 6) Visual and interaction tokens (from existing CSS patterns)

- Panels: `.fd-panel`, `.fd-panel-head`, `.fd-panel-body`
- Badges: `.fd-pillbadge` with tones `tone-ok | tone-muted | tone-danger | tone-cyan | tone-amber` (as used)
- Meters: `.fd-meter` with capacity tones (`capacityTone`)
- Typography: muted sublines `fd-row-sub`, danger variant `is-danger`
- Icons: inline SVG helper `icon(name, size)`; keep stroke-based, currentColor

**Accessibility color:** Never rely on color alone for critical state—pair with text (status strings, “blocked”, gate label, “over capacity”).

---

## 7) Accessibility (a11y)

- **Landmarks:** Panels use `<section>` with `aria-labelledby` pointing to heading ids (`fdBoardTitle`, `fdWorkloadTitle`, `fdEscalationsTitle`).
- **Live updates:** Main content region uses `aria-live="polite"` in the shell (`#fdContent`); avoid spamming with per-row announcements—prefer periodic refresh messaging via stale note.
- **Loading:** use `aria-busy="true"` on bodies while loading where implemented.
- **Disclosure (closed tasks):** `button[data-board-toggle]` with `aria-expanded`; controlled region should be associated via `aria-controls` if added (recommended improvement).
- **Keyboard:** All toggles and future interactive rows must be focusable with visible focus ring (match existing `.fd-btn`/interactive styles). Escape should close any future drawers.
- **Text alternatives:** Icon-only affordances (e.g. deliverable check) should have adjacent text or `aria-label` when meaning is not obvious; current chip uses icon—consider adding screen-reader text like “Has deliverable” if space allows.
- **Contrast:** Maintain existing theme contrast (dark UI); verify badge tones meet WCAG AA for text where possible.

---

## 8) Responsive behavior summary

| Breakpoint (conceptual) | Board | Workload |
|---|---|---|
| Desktop (≥ ~1024px) | Multi-column row: phase | title/chips | status; meta in one line | Grouped list, meter + text inline with identity block |
| Tablet | Row wraps; chips may move below title | Meter may stack under name/title |
| Mobile (< ~768px, aligns with `fd-mobile-only` patterns) | Single-column stacked rows; larger tap targets | Stacked identity → load → token/now; department headers readable |

**Implementation note:** Exact breakpoints follow existing `app.css` / layout classes; this design specifies behavior, not pixel values beyond intent.

---

## 9) Data contract notes (for implementers)

- Board/Workload consume the **same** `GET /api/agency/state` payload shape used today (`board.tasks`, `board.roster`, `metrics.*`, `board.standup` context elsewhere).  
- Any new fields (e.g. explicit project filter in UI) must be optional and degrade gracefully when absent.
- **Browser verification (required for client-visible changes):** Per repo rules, UI changes must be verified in a real browser via Playwright MCP / project UI verify flows; HTTP-only checks are insufficient for visual/interaction behavior.

---

## 10) Out of scope

- Pixel-perfect mockups (this is a behavior + structure design).  
- New API design beyond noting optional future endpoints.  
- Implementing drag-and-drop scheduling on the Board.

---

## 11) Acceptance checklist (for this design deliverable)

- IA covers Board, Workload, and their relation to Escalations.  
- Board and Workload each specify layout, components, data fields, interactions, states.  
- Responsive and accessibility sections included.  
- Aligns with current `public/index.html`/`app.js` structure and terminology.
