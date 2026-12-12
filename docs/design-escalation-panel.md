<!-- office:board-history-record -->
# Design Spec — Escalations Panel (level · owner · age)

**Task:** task_2m9czw · Planning phase · owner `po` · deliverable kind `doc`.

**Scope of this deliverable: a specification only.** No console code, no CSS, no state file and no service change is part of it. The implementer reads this document and writes `public/app.js` / `public/app.css`; nothing here is a shipped change.

**Revision note.** The previous draft of this document was written against the retired JARVIS console. It placed the panel in `#menu-popup` / `popup-*` divs, cited helpers (`el()`, `updatePopup()`, `syncOpenCodeLive()`) and classes (`.wl-row`, `.muted-note`) that FOUNDRY does not have, described a colour vocabulary (`--accent`, `--warn`, `--danger`) the console does not use, told the client to recompute the escalation level itself, and stated that the engine has **no resolve endpoint**. That last claim is false against the code as it stands: `POST /api/agency/escalation/:id/resolve` exists (`server.js` L2886–2902) and is implemented by `resolveEscalation()` in `agency.js` (L1907–1961). This revision rebinds every identifier to the FOUNDRY console as it stands on 2026-11-09.

---

## 1. Placement

FOUNDRY is a hash-routed single-page console. The Escalations panel is the **second panel of the `fd-grid-two` block on the Organization screen**, beside Leadership.

- The screen function is `screenOrganization()` (`public/app.js` L1347), reached by the route `#/organization`.
- Today the panel is a plain `<section class="fd-panel">` (`public/app.js` L1376–1389) inside `<div class="fd-grid fd-grid-two">` (L1361), next to the Leadership panel (L1362–1375). It stays exactly where it is; this spec changes what it renders, not where it sits.
- The panel's own markup becomes a **function of the model**, `renderEscalations(m)`, so the panel can also be rendered from the not-loaded branch of `screenOrganization()` (L1349–1351) with an empty body. The panel must therefore always be present in the DOM — a screen check that cannot run is a failure, not a skip.
- The live data path already exists: `GET /api/opencode/live` (`public/app.js` L315) → `data.agency` (= `agency.state()`) → `state.board` (L321) → `buildModel()` (`public/model.js` L184) → `model()`. `syncLive()` (L313) polls on `setInterval(syncLive, 7000)` (L2157) and re-renders, so **the panel re-renders every 7 s with no new timer, no new poll and no new fetch**.
- The **Office Board** panel (`renderBoard(m)`, same screen) shows the age of a blocked task's open escalation as a trailing `.fd-board-age` label (`public/app.js` L1212). That label and the escalation panel's own age come from the same `blockedSince` value and the same `ageLabel()` helper, so the two never disagree.

**One number, three places.** The panel's `.fd-count` badge is the **open** escalation count. It must equal `m.openEscalations.length`, the topbar bell badge (`#fdBellBadge`, `public/app.js` L1825–1830, same expression) and the engine's own `m.metrics.escalations.open` (`agency.js` L2513–2520, which filters on `!e.resolvedAt`).

## 2. Reuse (no new deps, no new colours)

- **Escaping.** `esc(value)` (`public/app.js` L82–86) escapes every API string interpolated into a template string. The console has no `el()` helper and `app.js` does not use `h()` from `model.js`; the panel follows the existing pattern of template strings + `esc()`.
- **Icons.** `icon(name, size)` (`public/app.js` L63–67) with the existing `ICONS` map. The panel may keep the leading `icon('alert', 18)` glyph of today's rows; no new icon is drawn.
- **Age.** `ageLabel(ts)` (`public/app.js` L1104–1113) already implements the age rule of §5. The panel calls it; it does not re-implement it.
- **Badges.** `.fd-pillbadge` (`public/app.css` L330–337) with its `tone-cyan` / `tone-amber` / `tone-danger` variants (L338–343). The level badge is one `.fd-pillbadge` with a tone class; no new badge style.
- **Rows.** `.fd-row`, `.fd-row-main`, `.fd-row-title`, `.fd-row-sub` and `.fd-empty` are the existing layout primitives.
- **Colour.** FOUNDRY's `--fd-*` tokens only (`public/app.css` L13–35): `--fd-text`, `--fd-text-2`, `--fd-muted`, `--fd-cyan`, `--fd-amber`, `--fd-red`, `--fd-line`. The legacy aliases (`--accent`, `--warn`, `--danger`, …, L37–46) exist for the Harbor Shift layer and are not used by FOUNDRY panels. **No new hex value anywhere.**
- **New CSS.** Only thin wrappers over the tokens above: `.fd-escalations`, `.fd-esc-row`, `.fd-esc-level`, `.fd-esc-owner`, `.fd-esc-age`, `.fd-esc-resolved-head`, `.fd-esc-resolved-row`. The level badge reuses `.fd-pillbadge`; the age reuses the pattern of `.fd-board-age` (L799).

## 3. Fields read from the model

`m` is the model from `buildModel()` (`public/model.js`). Two escalation lists are published:

| source | what it holds |
|---|---|
| `m.openEscalations` | the escalations with no `resolvedAt` (`public/model.js` L460) — the rows of the open section, and the number in the `.fd-count` badge |
| `m.escalations` | the **full** list, open and resolved (`public/model.js` L247, L573) — the source of the resolved section |
| `m.counts.escalations` | `openEscalations.length` (`public/model.js` L461) — the same number, published as a count |
| `m.metrics.escalations.open` | the engine's own count (`agency.js` L2513–2520) — must agree with the badge |

The engine writes an escalation record with `id`, `taskId`, `taskTitle`, `reason`, `level`, `owner`, `matrixRole`, `blockedSince`, `createdAt`, `resolvedAt` (`agency.js` L2289–2300); `resolveEscalation()` adds `resolution` when a note is given (L1927), and the task-level `resolveEscalations()` writes `resolution` too (L1892).

| field | render |
|---|---|
| `taskTitle` | row title, `esc()`ed; falls back to `taskId`, then to `Escalation` |
| `reason` | row sub-line, `esc()`ed |
| `owner` | `.fd-esc-owner` (§4) |
| `level` | `.fd-esc-level` (§4) |
| `blockedSince` | `.fd-esc-age` (§5) |
| `resolvedAt` | truthy ⇒ the record belongs to the resolved section |
| `resolution` | the resolved row's resolution text; `—` when the field is absent |

Order: the rows are rendered in the order the model publishes them (`m.openEscalations`, then `m.escalations` filtered to resolved). The engine's own order is the order it raised them (`d.escalations.unshift(...)`, `agency.js` L2289). The panel does not re-sort.

## 4. Level → owner and level → tone

The level is the **engine's**, not the console's.

- `deriveEscalationLevels(d)` (`agency.js` L2233–2255) recomputes the level of every open escalation on every read of the state (`state()` calls it in memory, L2529 — a read never writes, F-17): `level = min(3, 1 + floor((now − blockedSince) / BLOCK_ESCALATION_MS))`, with `BLOCK_ESCALATION_MS` = 24 h by default (L151). It also refreshes `owner` and `matrixRole` from `escalationStep(level)` (L2224–2226).
- **The client does not recompute the level.** `e.level` is read as published. The stale draft's client-side rule (`min(3, 1 + floor(ageHours/24))`) is dropped.
- One owner per level, from `ESCALATION_PATH` (`agency.js` L135–139):

| level | owner (`e.owner`) | badge tone |
|---|---|---|
| 1 | `Product Owner` | `tone-cyan` |
| 2 | `Orchestrator` | `tone-amber` |
| 3 | `Client` | `tone-danger` |

- The badge text is `L<level>` — `L1`, `L2`, `L3`. A record whose level is missing falls back to `L1` (today's behaviour, `public/app.js` L1386).
- The tone ramp is a plain three-way mapping in the renderer, written with the `.fd-pillbadge` tone classes. Today every escalation badge is `tone-danger` regardless of level (`public/app.js` L1386); that is what changes.

## 5. Age rule

`ageLabel(ts)` (`public/app.js` L1104–1113) is the single implementation, and the panel calls it unchanged. Age = `Date.now() − ts`: under one hour → `just now`; under a day → `Nh` (`7h`); a day and beyond → `Nd Nh` (`3d 7h`); a clock that went backwards (negative delta) → `just now`; a clock that cannot be read (missing, 0 or non-finite) → `age —`.

The panel passes `e.blockedSince` for an open escalation: the age is how long the work has been blocked. The age ticks on its own because the whole screen re-renders on the 7 s poll; there is no separate timer and no separate poll.

## 6. The resolved section

Below the open rows the panel renders a resolved section.

- The heading is `Resolved (N)`, where N is the number of escalations with a truthy `resolvedAt` — counted from `m.escalations`, not from the engine's metrics.
- The heading is **always rendered**, even at `Resolved (0)`, so the count is discoverable and the DOM contract does not change shape with the data.
- One row per resolved escalation, in the order `m.escalations` publishes them.
- A resolved row carries the title, the owner, the resolution and an age.
- The age on a resolved row is `ageLabel(e.resolvedAt)` — how long ago the escalation was closed. `ageLabel()` takes one timestamp, so the span the escalation stayed open is not recomputed; showing the time since it was resolved needs no new helper.
- The resolution text is `e.resolution` when present, `—` when absent (`resolveEscalation()` only writes it when a note was given, `agency.js` L1927).
- Resolved rows are dimmed with the muted token and carry no level badge: `deriveEscalationLevels()` skips resolved records (`agency.js` L2237), so a resolved escalation's `level` is the level it held when it was closed, and a stale level would be misleading.

## 7. Resolving an escalation

**The endpoint already exists.** `POST /api/agency/escalation/:id/resolve` (`server.js` L2886–2902) takes an optional `{ "reason": "<note>" }` body and calls `agency.resolveEscalation(id, reason, req.agencyCaller)` (`agency.js` L1907–1961). Its contract, as implemented:

| outcome | status | body |
|---|---|---|
| success | 200 | `{ ok: true, escalation: { id, taskId, taskTitle, reason, level, owner, matrixRole, blockedSince, createdAt, resolvedAt } }` |
| unknown id | 404 | `{ ok: false, error: { code: 'escalation_not_found', message } }` |
| already resolved | 409 | `{ ok: false, error: { code: 'already_resolved', message } }` |
| task no longer blocked | 409 | `{ ok: false, error: { code: 'task_not_blocked', message } }` |
| body not JSON | 400 | `{ ok: false, error: { code: 'invalid_json', message } }` |
| state save failed | 500 | `{ ok: false, error: { code: 'internal_error', message } }` — `resolvedAt` is rolled back and does not persist (`agency.js` L1937–1945) |

The status codes are the `ESCALATION_RESOLVE_STATUS` table (`server.js` L462–467). Resolving closes the escalation only: the task keeps its status and its `blockedReason` (PO decision D2).

**The console panel is READ-ONLY.** It renders no Resolve button, no edit control and no drill-down: `render()` (L1764) replaces `#fdContent.innerHTML` (L1775) on every 7 s poll, so an open card and the focus inside it would be destroyed mid-read. A panel that writes office state from a browser is out of scope for this task; the endpoint above is the supported way to resolve an escalation, and the console learns about it on its next poll, when the row moves to the resolved section and the open count drops by one.

## 8. DOM contract

The implementer produces exactly this markup. The `…` marks the parts that carry the API text of §3; everything else is literal.

```html
<section class="fd-panel fd-escalations">
  <div class="fd-panel-head"><h2>…Escalations</h2><span class="fd-count">N</span></div>
  <div class="fd-panel-body">
    <!-- one block per OPEN escalation -->
    <div class="fd-row fd-esc-row">
      … title … reason …
      <span class="fd-pillbadge fd-esc-level tone-cyan|tone-amber|tone-danger">L1</span>
      <span class="fd-esc-owner">Product Owner</span>
      <span class="fd-esc-age">3d 7h</span>
    </div>
    <!-- resolved section -->
    <div class="fd-esc-resolved-head">Resolved (8)</div>
    <div class="fd-row fd-esc-resolved-row"> … title … owner … resolution … age … </div>
  </div>
</section>
```

Rules that bind the markup:

1. `.fd-count` holds the **open** count (`m.openEscalations.length`) and nothing else.
2. `.fd-esc-level` carries exactly one of `tone-cyan`, `tone-amber`, `tone-danger` per §4, alongside `.fd-pillbadge`.
3. `.fd-esc-owner` carries `e.owner`; `.fd-esc-age` carries `ageLabel(e.blockedSince)`.
4. `.fd-esc-resolved-head` is present whenever the panel is, and its text is `Resolved (N)`.
5. `.fd-esc-resolved-row` is one per resolved escalation, with the title, the owner, the resolution and `ageLabel(e.resolvedAt)`.
6. With no open escalations the body holds one `.fd-empty` reading `Nothing is escalated.` — the copy the panel uses today (`public/app.js` L1387) — and the resolved section still follows.
7. With no model (`m === null`) the panel renders with the same empty body; the console's standard not-loaded copy is the screen's own `.fd-empty` (`public/app.js` L1350).
8. The panel adds no `aria-live` region: `#fdContent` is already `aria-live="polite"`.

## 9. Verification

The console's screen definitions live in `tools/ui_screens.js`. The `organization` entry (L154–174) is where this panel is checked; `node tools/ui_verify.js` sweeps every screen in a real headless browser on desktop and phone, watching the browser console for errors.

The `organization` entry gains measures that read the selectors of §8 and checks that feed on them:

| measure id | kind | selector |
|---|---|---|
| `escPanel` | `count` | `#fdContent .fd-escalations` |
| `escRows` | `count` | `#fdContent .fd-esc-row` |
| `escLevels` | `count` | `#fdContent .fd-esc-level` |
| `escOwners` | `count` | `#fdContent .fd-esc-owner` |
| `escAges` | `count` | `#fdContent .fd-esc-age` |
| `escResolvedHead` | `textValue` | `#fdContent .fd-esc-resolved-head` |
| `escResolvedRows` | `count` | `#fdContent .fd-esc-resolved-row` |
| `escInvariants` | `js` | an expression evaluated in the page (see below) |

The checks, with their ops:

| check | measure | op | value |
|---|---|---|---|
| the escalations panel is on the screen | `escPanel` | `gte` | 1 |
| the escalation rows carry a level, an owner and an age | `escInvariants` | `truthy` | — |
| the resolved escalations are counted | `escResolvedHead` | `truthy` | — |

Ops and kinds are the ones `collect()` and `judge()` implement (`tools/ui_screens.js` L327–357 and L397–410): kinds `count`, `textValue` and `js`; ops `gte` and `truthy`.

`escInvariants` is a `js` measure — an expression evaluated in the page — because the structural facts must hold whether or not the office happens to have an escalation at that moment. The expression asserts that the `.fd-count` text equals the number of `.fd-esc-row` elements, that every `.fd-esc-row` contains a `.fd-esc-level`, a `.fd-esc-owner` and a `.fd-esc-age`, that every `.fd-esc-level` carries one of the three tone classes, and that the `.fd-esc-resolved-head` text matches `Resolved (N)` with N equal to the number of `.fd-esc-resolved-row` elements. It returns `true` when all of that holds.

Two rules for the entry:

- The `ready` selector of the `organization` entry stays as it is (`#fdContent .fd-wl-row`, L157) — the screen must not wait on an escalation existing.
- The `count` measures `escRows`, `escLevels`, `escOwners`, `escAges` and `escResolvedRows` are **reported**, not asserted as `gte 1`: an office with no escalations has no rows, and a check that cannot pass is a failure, not a skip. The one count that is asserted is `escPanel` (`gte 1`), because the panel is always present.

Out of scope for this task: a Resolve button, editing from the panel, pagination, and any change to the existing Leadership, Office Board, Workload, Orchestrator or Standup panels.

---

## Re-verification 2026-11-09 (task_2m9czw)

- Re-read `public/app.js`, `public/model.js`, `public/app.css`, `agency.js`, `server.js` and `tools/ui_screens.js` against this document; every class name, field name, helper and line reference above was checked against the code as it stands.
- **Corrected — the resolve endpoint.** The stale draft's "the engine has no resolve endpoint and no writer of `resolvedAt`" is false: `server.js` L2886–2902 and `agency.js` L1907–1961 implement it, and `resolveEscalations(taskId, resolution)` (L1886–1897) writes `resolvedAt` on task completion. §7 states the real contract.
- **Corrected — placement.** The panel is in `screenOrganization()` (`public/app.js` L1376–1389), not in a `#menu-popup` flyout; `#menu-popup`, `popup-*`, `el()`, `updatePopup()`, `syncOpenCodeLive()`, `.wl-row` and `.muted-note` do not exist in FOUNDRY.
- **Corrected — the level.** The level comes from the engine (`deriveEscalationLevels`, `agency.js` L2233–2255); the client no longer recomputes it.
- **Corrected — the age.** `ageLabel()` already exists in `public/app.js` (L1104–1113) and implements exactly the age rule the stale draft described; the panel calls it instead of restating it.
- **Corrected — the data source and the vocabulary.** The panel reads the model the 7 s live poll already produces — it adds no fetch, and in particular no second read of `/api/agency/state` — and the colours are the `--fd-*` tokens with the existing `.fd-pillbadge` tone variants.
- **Confirmed unchanged.** `esc()` (L82–86), `icon()` (L63–67), `.fd-board-age` (app.css L799), `m.openEscalations` / `m.escalations` / `m.counts.escalations` (model.js L247, L460–461, L573–574), `ESCALATION_PATH` (agency.js L135–139), `BLOCK_ESCALATION_MS` (L151), `metrics().escalations` (L2513–2520), `ESCALATION_RESOLVE_STATUS` (server.js L462–467), the bell badge (`public/app.js` L1825–1830) and the `organization` entry of `tools/ui_screens.js` (L154–174).
- **Not verified here (no code change in this deliverable):** the rendered result, the browser console, the responsive layout and the `node tools/ui_verify.js` sweep — those belong to the implementation task that follows this spec.
