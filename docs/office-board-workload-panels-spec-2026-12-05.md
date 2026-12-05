# Office Board & Workload Panels — As-Built Specification (2026-12-05)

**Task:** *Design office board & workload panels* · board project `proj_office_build` · sprint `sprint_1` · phase Design · owner `ux` (`ui_ux_designer`) · deliverable kind `doc`.

**Scope:** a description of the two panels **as they exist in the shipped console today**, plus the delta against the 2026-11-09 design intent in `docs/design-office-board-workload-panels.md` (and its earlier sibling `docs/office-board-workload-panels-design.md`). No console code changed in this pass; this file is a record of what shipped.

**How to read the citations.** Every claim about the console cites `file:line`, read on 2026-12-05 in the office tree at `/home/opencode/virtual-office`. Paths are relative to that root. A claim that could not be read in the code is marked **unverified**; nothing here is inferred from the 2026-11-09 spec unless the spec is named as the source.

**Browser check: not performed.** No Playwright MCP server is registered in this session (the session's MCP resource list contains only `context7`), and the panel data comes from an authenticated API — the console's key gate (`public/index.html:104-117`, `public/app.js:220-243`) holds the panel data back from a browser without an owner credential, which this pass must not read. Therefore every claim below is **code-read**, and all rendered, console-error, state and responsive observations are marked **unverified**. The office's own sweep — `node tools/ui_verify.js`, which reads the same screen definitions in `tools/ui_screens.js` — is the evidence path for those.

---

## 1. Placement

- **Route / screen:** `#/organization` → `screenOrganization()` (`public/app.js:1802`, defined at `public/app.js:1429`). The route is in the console's known-route list (`public/app.js:1819`), in the sidebar as `Organization` with the `network` icon (`public/app.js:155`), and titled `Organization — The people, the roles and the work` (`public/app.js:173`).
- **Slot:** the panels are written into the single content slot `<main class="fd-content" id="fdContent" aria-live="polite">` (`public/index.html:86`). `render()` replaces that slot's `innerHTML` on every poll (`public/app.js:1843-1858`), so every panel is rebuilt wholesale each cycle.
- **Order on the screen today** (`public/app.js:1438-1489`), top to bottom:
  1. **Office Board** — `renderBoard(m)` (`public/app.js:1439`).
  2. **Workload & Resources** — `renderWorkload(m)` (`public/app.js:1440`).
  3. `fd-grid fd-grid-two` — **Leadership** (`public/app.js:1442-1456`) beside **Escalations** (`renderEscalations(m)`, `public/app.js:1457`).
  4. Orchestrator composer (`public/app.js:1460-1477`).
  5. Standup, when the engine published one (`public/app.js:1479-1489`).
- **Both panels are full width.** Neither carries a grid class; each is a `<section class="fd-panel">` in the page flow, so they stack above the two-column Leadership/Escalations row.
- **Not loaded.** When `model()` is null, `screenOrganization()` returns `renderBoard(null) + renderWorkload(null) + renderEscalations(null)` followed by a **fourth**, page-level `.fd-empty` with the same copy (`public/app.js:1431-1433`).

---

## 2. The Office Board panel

`renderBoard(m)` — `public/app.js:1195-1288`.

### 2.1 Head

`<section class="fd-panel" aria-labelledby="fdBoardTitle">` (`public/app.js:1279`), head `<h2 id="fdBoardTitle">` with the `list` icon (`public/app.js:1196`; icon path `public/app.js:34`) and a `.fd-count` badge holding **the number of board rows** (`public/app.js:1280`).

### 2.2 Body sections

| order | content | source |
|---|---|---|
| 1 | stale note | `staleNote()` — `public/app.js:1282`, defined `public/app.js:1184-1189` |
| 2 | meta line (`.fd-row-sub`) | `public/app.js:1283`, built `public/app.js:1270-1277` |
| 3 | row list `.fd-board` | `public/app.js:1284` |
| 4 | closed-tasks disclosure | `public/app.js:1285`, built `public/app.js:1266-1268` |

**Meta line** (`public/app.js:1270-1277`), joined with ` · `:
- project name, ellipsised to 48 characters (`shortName`, `public/model.js:135-139`), inside a `title` attribute carrying `project.goal` (`public/app.js:1272`) — only when `m.metrics.project` exists.
- sprint: `{name} · {daysRemaining}d left` (`public/app.js:1273`) or the literal `No active sprint` (`public/app.js:1274`). Both live inside the `if (project)` branch, so **no project means no sprint line at all**.
- `{inFlight} in flight` — tasks whose status is `m.workingStatus` (`public/app.js:1225`, `1276`).
- `{blocked} blocked` — tasks whose status is in `m.blockedStatuses` (`public/app.js:1226`, `1277`).

### 2.3 Rows

One `.fd-row.fd-board-row` per task (`public/app.js:1249-1258`). Which tasks: every task in `m.tasks` whose status is **not** in `m.closedStatuses` (`public/app.js:1216-1217`). Closed tasks are held aside for the disclosure (`public/app.js:1224`).

**Ordering rule** (`public/app.js:1218-1223`): status rank first, then `createdAt` ascending (oldest first). The rank comes from the engine's own status groups, never from hard-coded status names — `boardStatusRank()` (`public/app.js:1169-1175`): `m.workingStatus` → 0, `m.readyStatuses` → 1, `m.reviewStatuses` → 2, `m.blockedStatuses` → 3, anything else open → 4.

**Row fields** (left → right):

| zone | markup | source |
|---|---|---|
| phase chip | `<span class="fd-board-phase is-{slug}">{phase}</span>` | `public/app.js:1250`; slug by `phaseClass()` (`public/app.js:1123-1125`) |
| title | `.fd-row-title`, full text in `title`, trimmed to 64 chars + ellipsis | `public/app.js:1252`; `trimText()` `public/app.js:1178-1181` |
| facts line | `.fd-row-sub`: `{status} · {estimateHours}h · {points}pt · {owner}` | `public/app.js:1243-1253` |
| owner | `m.agentById.get(t.ownerId)` → name, or the literal `unassigned` | `public/app.js:1229-1230`; map built `public/model.js:417` |
| blocked reason | third line, `.fd-row-sub is-danger`, trimmed to 72 chars | `public/app.js:1254` |
| gate badge | `.fd-board-gate` + `shield` icon + the gate's published `label` | `public/app.js:1232-1235`; icon `public/app.js:53` |
| due chip | `.fd-pillbadge.tone-muted` + `dateLabel(t.dueAt)` | `public/app.js:1236`; `dateLabel` `public/app.js:106-109` |
| acceptance chip | `accepted` → `tone-ok`; `changes requested` → `tone-danger`; `pending` → nothing | `public/app.js:1237-1238` |
| deliverable glyph | `.fd-pillbadge.tone-cyan` + `check` icon (presence only) | `public/app.js:1239`; icon `public/app.js:47` |
| blocked age | `.fd-board-age` = `{age} blocked`, from the matching open escalation | `public/app.js:1240-1242`; `ageLabel()` `public/app.js:1134-1143` |
| status pill | `.fd-pillbadge {statusToneClass(m.statusTones[t.status])}` — **last** element in the row | `public/app.js:1257`; `statusToneClass()` `public/app.js:1110-1120` |

The gate is resolved by phase against the published vocabulary (`gateForPhase()`, `public/app.js:1163-1166`) and shown only while `task.gates[gate.id] !== 'approved'` (`public/app.js:1233`) — so it disappears on the next render after approval, with no reload.

### 2.4 Closed tasks

- Rows: `.fd-row.fd-board-closed` with the phase chip, the trimmed title and the status pill (`public/app.js:1261-1265`); the row is dimmed to `opacity: .6` (`public/app.css:813`).
- Disclosure: a real `<button type="button" class="fd-board-toggle" data-board-toggle aria-expanded="false">` reading `Closed tasks (n)`, followed by `<div class="fd-board-closed-list" data-board-closed hidden>` (`public/app.js:1266-1268`).
- Interaction: a delegated click handler on `[data-board-toggle]` flips `aria-expanded` and the list's `hidden` attribute (`public/app.js:2116-2124`). Nothing else in either panel is focusable.

### 2.5 States

| state | what the panel shows | source |
|---|---|---|
| not loaded (`m === null`) | `.fd-panel-body[aria-busy="true"]` with `.fd-empty` — `The office has not answered yet.` | `public/app.js:1197-1202` |
| malformed payload (`state.board.tasks` not an array) | `.fd-note.is-bad` — `Office board unavailable — agency payload malformed.` | `public/app.js:1203-1209` |
| empty (no open tasks) | `.fd-empty` — `No open tasks on the board.` | `public/app.js:1284` |
| populated | the rows above | `public/app.js:1284` |
| stale (last successful poll older than 21 s) | `.fd-note.is-warn` — `last updated {n}s ago`, rows kept | `public/app.js:1184-1189`, `1282` |
| offline | nothing extra: the page-level `.fd-banner` OFFLINE notice is already on the page | `offlineNote()` `public/app.js:716-727`, rendered at `public/app.js:1856` |

---

## 3. The Workload & Resources panel

`renderWorkload(m)` — `public/app.js:1295-1375`.

### 3.1 Head

`<section class="fd-panel" aria-labelledby="fdWorkloadTitle">` (`public/app.js:1367`), head `<h2 id="fdWorkloadTitle">` with the `users` icon (`public/app.js:1296`; icon path `public/app.js:31`) and a `.fd-count` badge holding **the number of rendered rows** (`public/app.js:1368`).

### 3.2 Body sections

| order | content | source |
|---|---|---|
| 1 | stale note | `public/app.js:1370` |
| 2 | totals line (`.fd-row-sub`) | `public/app.js:1371` |
| 3 | grouped list `.fd-wl` | `public/app.js:1357-1364` |

**Totals line** (`public/app.js:1371`): `{load} h of {cap} h ({percent})` then `{n} over capacity` in `.fd-wl-over` (red) or `none over capacity` in `.fd-wl-ok` (green).
- `load` = Σ `loadHours` over the **rendered rows only** (`public/app.js:1328`).
- `cap` = Σ `capacityHours` over the rendered rows only (`public/app.js:1329`).
- `percent` = `pct(load / cap)` (`public/app.js:1331`; `pct()` returns a whole 0-100 percentage and clamps — `public/model.js:110-112`).
- `over` = count of rendered rows with `loadHours > capacityHours` (`public/app.js:1330`).
- The office-wide `m.metrics.utilization` is **not** rendered anywhere in this panel.

### 3.3 Rows and grouping

- **Which rows:** every entry of `m.agents` with `manager === false` (`public/app.js:1311`). Managers stay in the Leadership panel (`public/app.js:1436`).
- **Grouping:** by `department`, each group headed by `.fd-wl-dept` carrying the department name or `Unassigned` (`public/app.js:1358`). Group order follows `state.vocab.departments`; a department the vocabulary does not list sorts last, and two unknown departments sort alphabetically (`public/app.js:1319-1326`).
- **Order inside a group:** `loadHours / capacityHours` descending (from the raw numbers), then `name` ascending (`public/app.js:1359-1363`).

**Row fields** (left → right):

| zone | markup | source |
|---|---|---|
| icon | `.fd-agent-icon` with an inline `--agent-accent` | `public/app.js:1346` |
| identity | `.fd-row-main` → name; sub-line `{title \|\| matrixRole} · {status}` | `public/app.js:1348-1349` |
| capacity | `.fd-wl-load` → the meter and the numbers line | `public/app.js:1351` |
| token dot | `.fd-wl-token {is-green\|is-amber\|is-red}` with a `title` tooltip `tokenToday / tokenCapacity` | `public/app.js:1342-1343`, `1352` |
| current task | `.fd-wl-now` — `now: {task title}` or `no task` | `public/app.js:1344`, `1353` |

**Capacity bar** (`public/app.js:1336-1341`): `<span class="fd-meter {capacityTone()}"><i style="width:{pct(load/cap)}%"></i></span>`; the numbers line is `{load} h of {cap} h ({pctLabel(pct(load/cap))})`. When `capacityHours` is 0 there is **no bar** and the line reads `— capacity n/a`.

**Capacity tone** — `capacityTone()` (`public/app.js:1151-1160`): no tone below 70 %; `tone-amber` from 70 %; `tone-danger` above 95 % **or** when `loadHours > capacityHours`.

**Token tone** (`public/app.js:1342`): red when `tokenExhausted`, amber at `tokenUtilization >= 0.8`, green otherwise.

### 3.4 States

| state | what the panel shows | source |
|---|---|---|
| not loaded (`m === null`) | `.fd-panel-body[aria-busy="true"]` with `.fd-empty` — `The office has not answered yet.` | `public/app.js:1297-1302` |
| malformed payload (`state.board.roster` non-null and not an array) | `.fd-note.is-bad` — `Workload unavailable — agency payload malformed.` | `public/app.js:1303-1309` |
| empty (no non-manager agents) | `.fd-empty` — `No agents registered.` | `public/app.js:1365` |
| populated | the rows above | `public/app.js:1357-1364` |
| stale | `.fd-note.is-warn` — `last updated {n}s ago`, rows kept | `public/app.js:1370`, `1184-1189` |
| offline | nothing extra (page-level banner) | `public/app.js:1856` |

---

## 4. The data each panel reads

### 4.1 The path

| step | what happens | source |
|---|---|---|
| endpoint | `GET /api/opencode/live` | `server.js:2987-2993` |
| payload | `fetchLiveData()` → `data.agency = agency.state(localDate())`, sent **only when the board revision moved** (`wantsBoard`) | `server.js:2902-2931`, esp. `2925` |
| console store | `state.board = data.agency`; `state.boardRev = data.boardRev` | `public/app.js:349-351` |
| model | `rebuild()` → `buildModel(board, activity, vocabulary, …)` → `model()` | `public/app.js:388-396`; `public/model.js:184` |
| vocabulary | `GET /api/agency/vocabulary` → `agency.vocabulary()` → `state.vocab` | `server.js:3334-3338`; `agency.js:3243-3301`; `public/app.js:291-299`, `2221` |
| cadence | `setInterval(syncLive, 7000)` and `setInterval(syncCapacity, 20000)` | `public/app.js:2225-2226` |

Neither panel adds a fetch, a poll or a route: both read the model the live poll already produced. The office-wide state route `/api/agency/state` is not called from the UI (`server.js:3341`).

### 4.2 Office Board fields

| field | where it is read | where it is produced |
|---|---|---|
| `id`, `title`, `phase`, `role`, `status`, `ownerId`, `estimateHours`, `points`, `gates`, `blockedReason`, `createdAt`, `startedAt`, `completedAt`, `dueAt`, `deliverable`, `acceptanceStatus`, `sprintId`, `projectId` | `m.tasks` (raw task objects) — `public/model.js:245` | task record — `agency.js:1875-1897` |
| owner name | `m.agentById.get(ownerId)` — `public/app.js:1229`; map `public/model.js:417` | roster — `agency.js:1321-1344` |
| status tone | `m.statusTones[status]` — `public/app.js:1257` | `vocabulary.taskStatusTones` — `agency.js:3251`; carried `public/model.js:189`, `579` |
| closed / open / working / ready / review / blocked groups | `m.closedStatuses`, `m.workingStatus`, `m.readyStatuses`, `m.reviewStatuses`, `m.blockedStatuses` — `public/app.js:1214`, `1225-1226`, `1169-1175` | `vocabulary.taskStatusGroups` — `agency.js:3273-3284`; carried `public/model.js:200-209`, `581-589` |
| gate for a phase | `state.vocab.gates` — `public/app.js:1164` | `agency.js:3259-3264`, from the `GATES` table `agency.js:110-122` |
| blocked age | `m.openEscalations` matched by `taskId`, field `blockedSince` — `public/app.js:1241-1242` | open set `public/model.js:460`, `574`; escalation record `agency.js:2521-2532` (`blockedSince` `2529`, level rule `2504-2505`) |
| project name, goal, status | `m.metrics.project` — `public/app.js:1212`, `1272` | `agency.js:2737-2745` |
| sprint name, days remaining | `m.metrics.currentSprint` — `public/app.js:1213`, `1273` | `agency.js:2692-2705` |

### 4.3 Workload fields

| field | where it is read | where it is produced |
|---|---|---|
| `manager`, `department`, `name`, `title`, `matrixRole`, `phases` | `m.agents[]` — `public/app.js:1311`, `1348-1349` | roster record — `agency.js:1327-1344` over `ROSTER` (`agency.js:244-269`); mapped `public/model.js:390-415` |
| `loadHours`, `capacityHours` | `public/app.js:1328-1330`, `1334-1335` | `agency.js:1329-1331` (load = Σ `estimateHours` of the agent's open tasks) |
| `utilization` (clamped 0-1) | not read by the panel; the panel uses the raw hours | `public/model.js:402` |
| `tokenToday`, `tokenCapacity`, `tokenUtilization`, `tokenExhausted` | `public/app.js:1342-1343` | `agency.js:1332-1335`; mapped `public/model.js:403-406` |
| `currentTask` (the task **title**) | `public/app.js:1344` | `public/model.js:408`; roster `activeTaskTitle` `agency.js:1340` |
| `status` | `public/app.js:1349` | `public/model.js:381-389`; roster `agency.js:1338` |
| department order | `state.vocab.departments` — `public/app.js:1312` | `agency.js:3289` (`rosterDepartments()`) |

`freeHours` is published by the roster (`agency.js:1330`) but the panel does not show it; it derives the same number from `capacityHours − loadHours` where it needs it.

---

## 5. The visual language the panels inherit

**Tokens.** The console's `--fd-*` set (`public/app.css:13-53`): surfaces `--fd-bg/-bg-2/-panel/-panel-2/-panel-3` (L15-19), lines `--fd-line`/`--fd-line-strong` (L20-21), text `--fd-text`/`--fd-text-2`/`--fd-muted` (L24-26), accents `--fd-cyan`, `--fd-blue`, `--fd-violet`, `--fd-pink`, `--fd-green`, `--fd-amber`, `--fd-red` (L29-35), radii `--fd-radius`/`--fd-radius-sm` (L48-49). The legacy aliases `--bg`, `--panel`, `--accent`, `--ok`, `--warn`, `--danger` (L37-46) belong to the Harbor shift layer and are **not** used by these panels.

**The panels' own CSS block** — `public/app.css:771-836`, plus the meter danger tone at `public/app.css:859`:

- `.fd-board` (L773) — the column of board rows, 10 px gap.
- `.fd-board-row` (L774) — a flex row, 10 px gap.
- `.fd-board-phase` (L775-784) — 10.5 px / 700 / uppercase / letter-spaced, pill, `--fd-line` border, `--fd-panel-3` fill. Per-phase colour rules (L785-791): planning `--fd-cyan`, analysis `--fd-blue`, design `--fd-violet`, development `--fd-green`, review `--fd-amber`, deployment `--fd-red`, operations `--fd-text-2`. The rules use `color-mix()` over the existing tokens — **no new hex in the block**.
- `.fd-board-gate` (L793-798) — 11 px / 600, `--fd-amber`.
- `.fd-board-age` (L799) — 11 px / 600, `--fd-red`.
- `.fd-board-toggle` (L800-812) — ghost button, `--fd-radius-sm`, with a `:focus-visible` rule `outline: 2px solid var(--fd-cyan)` (L812) — the console's only focus-visible rule today.
- `.fd-board-closed` (L813), `.fd-board-closed-list` (L814-815).
- `.fd-wl` (L817), `.fd-wl-dept` (L818-823) — 11 px / 700 / uppercase, `--fd-muted`.
- `.fd-wl-row` (L824), `.fd-wl-load` (L825) — a fixed 150 px column, `.fd-wl-token` (L826-833) — an 8 px dot, `.fd-wl-now` (L834) — fixed, right-aligned, max 170 px, `.fd-wl-over` / `.fd-wl-ok` (L835-836).
- `.fd-meter.tone-danger > i` (L859) — red→amber gradient.

**Primitives inherited.** `.fd-panel` (L268-273), `.fd-panel-head` (L275-286, `h2` at 15 px / 600, `.fd-count` at L281-286), `.fd-panel-body` (L287), `.fd-row` (L530-536), `.fd-row-main` / `.fd-row-title` (13 px / 600) / `.fd-row-sub` (11.5 px, `--fd-muted`) (L537-539), `.fd-pillbadge` + tones (L330-343), `.fd-meter` + tones (L345-357), `.fd-empty` (L634), `.fd-note` + `is-warn` / `is-bad` / `is-ok` (L545-553), `.fd-content` (L229).

**Semantics.** Each panel is a `<section>` labelled by its own `<h2>` id (L1196/1296, `1279`/`1367`). The only live region is `#fdContent`'s existing `aria-live="polite"` (`public/index.html:86`) — the panels add none. `aria-busy="true"` is set on the panel body **only** in the not-loaded branch (L1200, L1300) and is simply absent once rows exist.

**Motion.** The panels' CSS block declares no transition or animation, so there is nothing to switch off under `prefers-reduced-motion` — the console's existing reduced-motion block (`public/app.css:421-423`) still holds exactly one rule, the orb's ring.

**One rule is referenced but missing:** the blocked reason is written as `.fd-row-sub is-danger` (`public/app.js:1254`), but `public/app.css` has no `.is-danger` rule for `.fd-row-sub` — the only `is-danger`-shaped rules are `.fd-pillbadge.tone-danger` (L341) and `.fd-meter.tone-danger` (L859). The blocked reason therefore inherits the muted sub-line colour rather than the danger tone the 2026-11-09 spec asked for.

---

## 6. Responsive behaviour

- The panels sit in the page flow, so the only width-driven change they inherit is the content gutter: `.fd-content` is `22px 26px 44px` on the desktop (`public/app.css:229`) and `14px 14px calc(var(--fd-tabbar-h) + 26px)` at ≤900 px (`public/app.css:739`), where the sidebar is hidden and the phone tab bar appears (`public/app.css:736-761`).
- The Leadership/Escalations row below them collapses to one column at ≤560 px (`public/app.css:765`); the panels themselves are full width at every width.
- **Inside a row** the layout is flex with no wrap rule: `.fd-row` is `display:flex; gap:12px` (`public/app.css:530-536`), `.fd-row-main` is `flex: 1 1 auto; min-width: 0` (L537). The board row's chip zone (gate, due, acceptance, deliverable, age, status pill) has no `flex-wrap` and every chip is `flex: none`, so on a narrow screen the row's fixed columns can exceed the usable width. The workload row is worse: `.fd-wl-load` is `flex: 0 0 150px` (L825), `.fd-wl-now` is `flex: none; max-width: 170px` (L834) and the token dot is `flex: none` (L827) — about 364 px of fixed width plus gaps against roughly 330 px of usable width at the 390 × 844 phone viewport the office's sweep uses (`tools/ui_browser.js:39`). **Computed from the stylesheet, not browser-verified.**
- The vertical rhythm inside a panel is `.fd-panel-body`'s 10 px column gap (`public/app.css:287`).
- The console's own responsiveness rule is that the core keeps the top of the reading order and the panels below it stack in one column on a phone (`docs/design-jarvis-command-center.md:131-147`). The two panels here are ordinary blocks in that flow: they are not given a height of their own and do not scroll independently.

---

## 7. Delta against `docs/design-office-board-workload-panels.md` (2026-11-09)

The 2026-11-09 spec carried 15 numbered acceptance criteria (§7) plus field lists in §3 and rendering rules in §5. The table maps each of them to what shipped. "Spec §N" refers to that document.

| # | Spec item | As shipped today | Verdict |
|---|---|---|---|
| 1 | §7.1 — `renderBoard(m)` / `renderWorkload(m)` return `section.fd-panel` with head + `.fd-count` + body; called from `screenOrganization()`; the "The workforce" card grid is removed | `public/app.js:1195`, `1295`, `1439-1440`; the workforce grid is gone from the screen | **as specified** |
| 2 | §7.2 — one `.fd-board-row` per non-closed task; `.fd-count` equals that number | `public/app.js:1216-1217`, `1280`, `1284` | **as specified** |
| 3 | §7.3 — sort by status rank then `createdAt` ascending, no hard-coded status names | `boardStatusRank()` `public/app.js:1169-1175`, sort `1218-1223` | **as specified** |
| 4 | §7.4 — phase chip `.fd-board-phase.is-<phase>`; status pill from `statusToneClass(m.statusTones[status])`; owner from `m.agentById`; `unassigned` when unowned | `public/app.js:1250`, `1257`, `1229-1230` | **as specified**, except §5's "unassigned in the amber tone" — the word is plain text in the sub-line |
| 5 | §7.5 — one `.fd-board-gate` badge carrying the published `label`, gone on the next render after approval | `public/app.js:1232-1235`, `gateForPhase()` `1163-1166` | **as specified** |
| 6 | §7.6 — a blocked task renders `blockedReason` and the escalation age; no age without an open escalation | `public/app.js:1240-1242`, `1254` | **shipped differently** — the reason line carries `.is-danger`, for which the stylesheet has no rule (`public/app.css`: only `tone-danger` at L341/L859), so it renders muted, not in the danger tone |
| 7 | §7.7 — one `.fd-wl-row` per non-manager, grouped by department, no manager | `public/app.js:1311`, `1357-1364` | **as specified** |
| 8 | §7.8 — bar width `pct(load/cap)`; `load > cap` → `tone-danger`; **exactly `load === cap` never danger**; `cap === 0` → `— capacity n/a`, no bar | `capacityTone()` `public/app.js:1151-1160`; bar `1336-1341` | **shipped differently** — `capacityTone` returns `tone-danger` for any ratio > 0.95, so an agent booked to exactly their capacity renders red, against §5 and AC8. The `cap === 0` case is as specified |
| 9 | §7.9 — header totals are the sums over the **rendered** rows; the office-wide `m.metrics.utilization.percent` is never the panel total | `public/app.js:1328-1331`, `1371`; the office-wide figure is not rendered at all | **as specified** |
| 10 | §7.10 — every API value escaped | `esc()` on titles, reasons, names, roles, labels and chip text (`public/app.js:1234`, `1252-1254`, `1348-1352`); the phase class is a slug (`1123-1125`) and the pill class comes from a closed map (`1110-1120`) | **as specified** |
| 11 | §7.11 — empty copy `No open tasks on the board.` / `No agents registered.`; bodies never empty | `public/app.js:1284`, `1365` | **as specified** |
| 12 | §7.12 — not-loaded copy `The office has not answered yet.`; stale (> 21 s) keeps the rows and shows `.fd-note.is-warn` containing `last updated` | `public/app.js:1197-1202`, `1300`, `1184-1189` | **as specified** |
| 13 | §7.13 — the CSS block with `.fd-board*`, `.fd-wl*`, `.fd-meter.tone-danger > i`, per-phase colours, a `:focus-visible` rule for `.fd-board-toggle`, `--fd-*` only | `public/app.css:771-836`, `859`, `812` | **as specified** (no hex added in the block) |
| 14 | §7.14 — no new interval, no new fetch, no `/api/agency/state`, no dependency, no `state/` access | polls unchanged (`public/app.js:2225-2226`); the panels read the model only | **as specified** |
| 15 | §7.15 — `tools/ui_screens.js` gains `.fd-board-row` / `.fd-wl-row` measures; the old workforce selector and check are repointed; the sweep passes | `tools/ui_screens.js:157`, `161-162`, `178-180` | **as specified in the definitions**; the sweep result is **unverified** in this pass |
| 16 | §1 placement — Board first, then the Leadership/Escalations row, then Workload | Board, Workload, then Leadership/Escalations (`public/app.js:1439-1457`) | **shipped differently** — Workload sits above the Leadership/Escalations row instead of below it. (The earlier sibling spec, `docs/office-board-workload-panels-design.md` §2, wanted Leadership/Escalations first, then Board, then Workload; the shipped order matches neither document exactly.) |
| 17 | §3 board header — stage pill, `budget 480h`, the project task counts, and the sprint totals (`12 tasks · 5 done · 4 in flight`) | project name (goal in `title`), sprint name + days left, `N in flight`, `N blocked` (`public/app.js:1270-1277`) | **partially shipped** — the stage pill, the budget and the sprint task totals are missing |
| 18 | §3 board row — the matrix role under the title when unowned; an on-time/overdue chip beside the due date; a sprint tag | not rendered (`public/app.js:1243-1253`) | **not shipped** |
| 19 | §3 workload row — the phase and project name beside the current task; the agent's phases; the session chip | `now: {task}` only (`public/app.js:1344`); `sessionStatus` exists in the model (`public/model.js:407`) but is not shown | **not shipped** |
| 20 | §3 office-wide metrics — a labelled office-wide line for `m.metrics.utilization`, SLA, `tokens.byRole` | not rendered in either panel | **not shipped** (the spec made these optional: "if shown at all") |
| 21 | §5 row zone — the status pill first in the right-hand zone | the status pill is the **last** element of the row (`public/app.js:1257`) | **shipped differently** (cosmetic) |
| 22 | §6 accessibility — no second live region; `aria-busy` while not loaded; focus-visible on the disclosure; phase and status never colour-only | live region: only `#fdContent` (`public/index.html:86`); `aria-busy` `public/app.js:1200`, `1300`; focus-visible `public/app.css:812` | **as specified**, except the token dot: `.fd-wl-token` is a colour-only 8 px dot with a `title` tooltip (`public/app.js:1352`, `public/app.css:826-833`) — colour carries the token state with no text label |
| 23 | §5 "the workforce grid is replaced" — one roster view per screen | the grid is gone; the Leadership panel keeps the managers (`public/app.js:1436`), Workload keeps the workers | **as specified** |
| 24 | §4 states — offline adds nothing to the panel | the page-level `.fd-banner` is the only offline surface (`public/app.js:1856`, `716-727`) | **as specified** |

Two further differences the specs did not anticipate:

- **The workload panel's malformed check reads `state.board.roster`** (`public/app.js:1303-1304`), not `state.board.tasks` as §4 named. The copy matches the spec's wording for each panel.
- **The stale note measures the last *poll*, not the last board change.** `state.lastSync` is refreshed on every successful live poll (`public/app.js:357`), while the board itself is only re-sent when its revision moves (`server.js:2925`). "last updated {n}s ago" therefore reports the last successful read of the office, which is what §4 asked for; if the intent were "the board has not moved", the board's own revision (`state.boardRev`, `public/app.js:351`) is the signal.

---

## 8. Open gaps left to Development

| # | gap | file that would carry the change |
|---|---|---|
| 1 | `capacityTone()` makes an exactly-full agent red (`ratio > 0.95` → `tone-danger`). The 2026-11-09 spec says exactly-full is at most amber; only `load > cap` is danger | `public/app.js` (`capacityTone`, L1151-1160) |
| 2 | The blocked reason renders muted, because `.fd-row-sub.is-danger` has no rule | `public/app.css` (add a rule for the blocked reason) |
| 3 | The workload row's icon has no styling: the only `.fd-agent-icon` rule is scoped `.fd-agent .fd-agent-icon`, and the workload row is not inside `.fd-agent` | `public/app.css` (a standalone `.fd-agent-icon` rule) |
| 4 | No narrow-width rule for the two row layouts: the board row's chip zone cannot wrap, and the workload row carries ~364 px of fixed columns against ~330 px of usable width at 390 px | `public/app.css` (a ≤ 560 px block for `.fd-board-row` / `.fd-wl-row` / `.fd-wl-load` / `.fd-wl-now`) |
| 5 | The token dot is colour-only; the spec's "never colour-only" rule was not applied to the token state | `public/app.js` (an accessible label on `.fd-wl-token`) |
| 6 | The workload row does not carry the current task's phase and project, the agent's phases, or the session chip | `public/app.js` (`renderWorkload` row, L1345-1354) |
| 7 | The board header is missing the stage, the budget, the project task counts and the sprint totals; the board row is missing the matrix role for an unowned task, the overdue chip and the sprint tag | `public/app.js` (`renderBoard` header L1270-1277 and row L1243-1253) |
| 8 | `unassigned` is plain text; the spec asks for the amber tone | `public/app.js` (`renderBoard` row, L1243-1253) |
| 9 | The not-loaded branch renders the same copy four times (board, workload, escalations, and the page-level `.fd-empty` at L1432) — decide whether the trailing copy stays | `public/app.js` (`screenOrganization`, L1431-1433) |
| 10 | The sweep proves the board count badge equals the row count, but nothing proves the **ordering** (status rank, then `createdAt`) or that no manager appears in the workload panel | `tools/ui_screens.js` (the `organization` entry, L154-187) |

---

## 9. What this pass did and did not verify

**Verified by reading the code today** (cited inline): the placement and the screen order; every panel's markup, ordering rule, field set, and empty / not-loaded / stale / malformed / offline branch; the data path from `GET /api/opencode/live` through `state.board` → `buildModel()` → `model()`; the engine records that produce the fields (task record, escalation record, roster/workload record, metrics, vocabulary); the tokens, classes and layout rules the panels use; the responsive rules that reach them; the screen definitions in `tools/ui_screens.js`.

**Not verified (marked unverified above):**

- The **rendered** panels — no browser was driven. No Playwright MCP server is registered in this session, and the panel data needs an authenticated console session that this pass must not obtain.
- The **browser console** — no console-error reading was possible; `node tools/ui_verify.js` was not run (no shell command was issued in this pass).
- The **empty, loading, error, stale and offline states as rendered** — they are described from the code paths that produce them, not from a screenshot.
- The **responsive behaviour at a narrow width** — computed from the stylesheet (§6), not observed.

The evidence for the rendered claims is the office's own sweep: `node tools/ui_verify.js` reads the same screen definitions (`tools/ui_screens.js:154-187`) and asserts, among other things, that the workload panel has at least one row, that the board panel is on the screen, and that the board's `.fd-count` equals its `.fd-board-row` count (`tools/ui_screens.js:173`, `178-180`). The console's standing rule is that a client-visible change is not accepted until it has been looked at in a real browser, and that the acceptance path is the Playwright MCP server running `.playwright-mcp/owner-console.js`, which reads the same screen definitions (`docs/design-jarvis-command-center.md:163-175`).
