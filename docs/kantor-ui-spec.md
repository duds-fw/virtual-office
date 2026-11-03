# Kantor room specification (Design phase)

## 1 Overview and ownership

This is the Design-phase deliverable for Kantor. It replaces the console's Three.js office scene with a self-contained 2D isometric room drawn from inline SVG and CSS, with no external image, font or script. Scope, interfaces and acceptance criteria remain those in docs/kantor-brief.md; this specification adds the concrete layout, element identities and measurement contract needed for implementation.

Frontend owns this specification and visual layer. The Software Engineer implements it in public/index.html and updates tools/ui_screens.js and tools/ui_verify.js in the same change. QA verifies every state. No server, API, authentication or state behaviour changes. Dashboard view, agency panels, vocabulary loading, phase-room mapping, roster grouping, activity journal read and status calculations remain engine-owned; this design only changes how they are drawn.

Non-goals from the brief are preserved: no external artwork or fonts, no build step, no new components where existing ones suffice, and no changes to unrelated Three.js code beyond removing it from the office path. The console must remain usable when cdn.jsdelivr.net is unreachable, achieved by removing the import map, module and generated canvas from the office path. Existing :root tokens, .panel, .card, .agent, .stat and .feed components are reused, with 8px section spacing and the existing type scale.

## 2 SVG document structure

The office view keeps its current section and containers. main.scene-wrap keeps the scene and overlays; it gains id="sceneWrap" so responsive checks can target it. div#scene remains the scene container, but its only child becomes one inline SVG. No canvas is present in the office path.

The SVG root is svg#kantor with viewBox="0 0 1000 700", preserveAspectRatio="xMidYMid meet", role="img", aria-labelledby="kantorTitle", and xmlns="http://www.w3.org/2000/svg". It contains title#kantorTitle and desc#kantorDesc; desc is updated by script with a short roster summary such as "12 agents at desks". Four groups paint in this order: g#kantor-floor, g#kantor-desks, g#kantor-agents, g#kantor-bubbles. Keeping separate groups lets Development clear and redraw desk, agent and bubble nodes without touching the floor.

All SVG geometry uses CSS variables where possible: floor and desk fills use var(--panel), var(--border), var(--accent), var(--text) and var(--muted); status dots use var(--ok) for working and a muted slate for idle. Text uses font-family:'Inter',system-ui,sans-serif at 10px to 12px. No @import, CSS url() or image reference may appear.

Elements around the scene:

- div#kantorStatusBar: a scene overlay group, aria-label="Office status", containing three .stat elements: span#kantorOfficeStatus, span#kantorActiveTasks, span#kantorActiveSprints. Their visible text is the office status string, active task count and active sprint count.
- aside#rosterPanel remains unchanged and carries the accessible agent cards through div#agentList.
- section#kantorActivity is placed inside the roster panel below div#agentList, with aria-live="polite" and child div#kantorActivityFeed using .feed markup. It renders the most recent activity lines and is the office view's activity panel.
- The "Drag to orbit" hint is removed from the office view because the scene no longer orbits.

Accessibility: svg#kantor is presentational relative to the roster, which keeps real names, roles and status dots. It has role="img" and a title, but is not made focusable. Each agent group contains a title element with name and status. The roster panel retains keyboard reachability and labels. Status colors use existing token colors and helper text is at least 10px.

## 3 Roster-driven desk layout algorithm

Inputs are the existing agents array in roster order and its length N. The same source that populates div#agentList populates the scene, so no agent is drawn twice.

Constants: viewBox width W=1000, height H=700, margin M=48, titleReserved=40, columnsMinimum=3, columnsMaximum=8, basePitchX=70, basePitchY=54, minimumPitchX=46, minimumPitchY=38.

1. If N is 0, draw the floor and one centered text element in g#kantor-agents reading "No agents online". No desk or bubble nodes are created.
2. Compute columns as clamp(ceil(sqrt(N)), columnsMinimum, columnsMaximum). Compute rows as ceil(N / columns).
3. Compute usableW = W - 2*M and usableH = H - 2*M - titleReserved.
4. Compute pitchX = min(basePitchX, usableW / max(columns-1,1)); if below minimumPitchX, increase columns within columnsMaximum and recalculate rows. Apply the same for pitchY. If it still cannot fit, scale all avatar and desk geometry by min(1, usableW/(columns*basePitchX), usableH/(rows*basePitchY)), floor 0.65.
5. For agents in roster order, assign zero-based col = index % columns and row = floor(index / columns).
6. Project into the isometric plane: px = (col - row) * pitchX * 0.5; py = (col + row) * pitchY * 0.5.
7. Compute the bounding box of all (px,py). Translate all points so the box is centered in the usable rectangle: originX = M + (usableW - (maxPx-minPx))/2 - minPx; originY = M + titleReserved + (usableH - (maxPy-minPy))/2 - minPy.
8. For each agent, final anchor is (originX + px, originY + py). The desk is placed at that anchor. The avatar is placed 8 units in the foreground, at anchorY + 8, so each avatar sits in front of its desk.
9. Desk nodes are inserted into g#kantor-desks in ascending py order. Agent nodes go into g#kantor-agents in ascending py order. Bubble nodes go into g#kantor-bubbles after all agent nodes. SVG document order is paint order, which keeps nearer rows in front.

This algorithm avoids overlap because pitch comes from row and column counts.

## 4 Avatar, desk and room geometry

Floor: rounded rectangle in g#kantor-floor, x=M, y=M, width=W-2*M, height=H-2*M, rx=24, fill gradient from var(--panel) to #020617, stroke var(--border), stroke-width 1. Site title text is drawn near the top centre. There is no per-room geometry: the 2D scene represents the whole office floor and the roster remains the authority for department and phase grouping.

Desk group .desk-node with data-agent-id:
- shadow ellipse: cx 0, cy 8, rx 26, ry 9, fill #000000, opacity 0.18
- top rectangle: x -24, y -10, width 48, height 20, rx 4, fill #1e293b
- front rectangle: x -24, y 8, width 48, height 7, rx 2, fill #0b1224

Avatar group .agent-node with data-agent-id and data-agent-name:
- body rectangle: x -12, y -42, width 24, height 32, rx 6, fill from the agent colour
- head circle: cx 0, cy -56, r 9, fill skin colour #e2c4a8
- hair cap rectangle: x -9, y -64, width 18, height 6, rx 3, fill #334155
- status dot: circle cx 15, cy -42, r 4; working uses var(--ok), idle uses #475569
- name label: text x 0, y 20, text-anchor middle, font-size 10, fill var(--text), with the name truncated to 14 characters plus an ellipsis when needed
- a title child provides name and status for hover and assistive technologies.

Z sorting follows the py value so overlapping rows read naturally from top to bottom.

## 5 Speech bubble and activity rules

> Superseded by §12 (2026-11-04): the bubbles are no longer drawn in the room.
> The eligibility rules below still hold — they decide whose name plate is lit
> up — and the activity panel and the feed are unchanged.

Activity data comes from the existing /api/agency/activity call and the liveActivity array. A bubble may be shown only for agents whose latest activity entry is no older than 30 minutes.

Eligibility and content:
- now = Date.now(); cutoff = now - 30*60*1000.
- Candidate entries are liveActivity entries with at >= cutoff.
- An entry matches an agent when its who value equals that agent's name. Other who values do not attach to an individual agent.
- If multiple candidate entries match the same agent, use the one with the greatest at.
- Text is taken from entry.text, trimmed, with an ellipsis after 70 characters.

Bubble geometry group .speech-bubble with data-agent-id:
- rect with rx 8, fill rgba(15,23,42,0.92), stroke var(--border), stroke-width 1
- tail polygon pointing downward to the agent head, ending at the avatar head circle
- text at padding offset, font-size 10, fill var(--text)
- bubble width clamped between 56 and 180 SVG units; height 24 for one line
- bubble position centered horizontally over its agent and vertically above the head by at least 24 units
- if a bubble would extend beyond the floor bounding rectangle, shift it horizontally until it fits
- every sync rebuilds g#kantor-bubbles from the eligible map; empty activity leaves the rest of the scene intact.

Bubble text is presentational and may be truncated; the full line remains available in the activity panel and popup feed.

## 6 Agent cards, activity panel and status bar

Agent cards are the existing .agent rows in div#agentList, rendered by unchanged renderAgentList() grouping logic. Development adds a data-agent-id attribute to each personRow so browser checks can correlate roster count with scene count. Badge, name, role and status dot styles are reused unchanged. They are the accessible representation; SVG nodes are visual.

Activity panel: div#kantorActivityFeed updates whenever syncActivity and syncOpenCodeLive run, showing at most the eight most recent entries with the same line markup as the popup feed. Empty state text is "The office has not recorded any activity yet." Error or offline state keeps the last successful content and does not clear bubbles.

Status bar: div#kantorStatusBar is a live group with aria-live="polite". Its three values are bound in the same code paths that already update the office:

- div#kantorOfficeStatus receives the same value as #opencodeStatus: "active + background", "simulation only", or "offline"; colour is var(--ok) or var(--danger).
- div#kantorActiveTasks receives boardMetrics().open when liveBoard exists, otherwise tasks that are not done.
- div#kantorActiveSprints receives liveBoard.sprints with active status, or 1 in simulation when metrics.currentSprint exists.

No second calculation is introduced. Kantor rendering happens after renderAgentList() and after existing stores update. No endpoint is added.

## 7 Responsive rules

The SVG has no intrinsic pixel size; it scales inside div#scene, which keeps its existing position in the office grid. Overflow is hidden on .scene-wrap and .view-office.

Desktop: the office view continues to use two columns, scene then a 264px roster. The SVG fills its column width and height and its aspect ratio is preserved.

At 820px or below: the roster panel moves under the scene and takes the rest of the column; the scene wrapper takes the height the room needs plus the height the game HUD covers (§12). The SVG scales to full scene width; its height follows from aspect ratio. Internal pitch values recalculate only on roster size or viewport width change, debounced, not on every animation frame.

At 680px or below: spacing reduces as today; the scene wrapper keeps a 200px minimum height; the activity popup becomes a full-width bottom sheet with 75vh maximum when opened. The SVG remains aspect-preserving and receives no fixed height. Agent label font size can remain 10px because viewBox scaling preserves relative size.

At 420px: token rows narrow as today. No new breakpoint-specific SVG dimension is introduced; the layout algorithm remains responsible for fitting content.

At 390px: the viewport check requires no horizontal scrollbar. That is achieved by min-width:0 on scene-wrap, roster panel and grid cells, keeping the SVG shrink-to-fit with overflow hidden, and keeping the roster and activity content in a single column. Coarse-pointer handling is unchanged; there is no orbit hint to hide.

Empty and simulation states keep the same dimensions, so measurements cannot change when data arrives after layout.

## 8 Measures for tools/ui_screens.js

Add a new screen named kantor and keep office as an alias with the same definition so existing --view office invocations and the MCP copy remain valid. The MCP copy of the screen definitions must receive the same object.

kantor screen definition:

- label: Kantor
- enter: view office
- ready: #agentList has children; #kantor has children; #kantorOfficeStatus has non-empty text
- settle: 800 milliseconds
- measures: viewVisible visible #view-office; navView attr #viewNav .vnav-btn.is-active data-view; keyGateVisible visible #keygate; kantorPresent count #scene svg#kantor; kantorNodeCount count #kantor .agent-node; kantorBubbleCount count #kantor .speech-bubble; canvasCount count #scene canvas; rosterVisible visible #rosterPanel; rosterKids children #agentList; rosterCards count #agentList .agent[data-agent-id]; siteNameLen text #siteName; officeStatusLen text #kantorOfficeStatus; activeTasksLen text #kantorActiveTasks; activeSprintsLen text #kantorActiveSprints; activityKids children #kantorActivityFeed.
- checks: the office view is shown (truthy viewVisible); the office view is active (navView equals office); no key gate (falsy keyGateVisible); the Kantor SVG is present (kantorPresent >= 1); agents are drawn (kantorNodeCount >= 1); no 3D canvas remains (canvasCount = 0); the roster is shown (truthy rosterVisible); the roster is populated (rosterKids >= 1); roster cards carry agent ids (rosterCards >= 1); the site is named (siteNameLen >= 1); office status is populated (officeStatusLen >= 1); active task count is populated (activeTasksLen >= 1); active sprint count is populated (activeSprintsLen >= 1).

The existing office screen should be replaced by this definition rather than left expecting a canvas. Measurements canvasSize and sceneCanvas are no longer applicable; any external MCP copy that still asserts a canvas would fail and must be updated alongside this change.

## 9 Development amendments (recorded after implementation)

Development changed three details of this specification. The reasons are recorded here so that the document and the code agree.

1. **The room is framed on its content, not on the fixed 1000 by 700 plate.** The floor plate is drawn around the desks that were drawn, and the SVG viewBox follows the plate. A fixed plate left the room as a small cluster in the middle of an empty floor at every screen size, and the names were unreadable on a phone. The viewBox attribute in the markup keeps its initial value; script replaces it on every draw.
2. **The name plates are their own group.** `g#kantor-names` is painted after `g#kantor-agents`, so a name is never hidden by the person sitting in front of it. The plate carries the name, the agent group keeps a title element with the name and the status.
3. **The pitch was raised.** basePitchX is 150 and basePitchY is 80, with floors of 120 and 64. The original 70 by 54 pitch was narrower than a desk and its name, so the desks overlapped. The layout algorithm is otherwise unchanged.

The status bar, the activity panel, the bubble rules, the roster and the accessibility contract are unchanged.

## 10 Design decisions and risks

Decisions taken:

- Remove the canvas entirely rather than retaining a hidden compatibility canvas. This makes ac_6 falsifiable and avoids a second rendering surface.
- One SVG root with four paint groups replaces many per-room coordinate calculations. Spatial room grouping from the 3D view is no longer used; the roster remains the source for department and phase grouping.
- Roster order drives desk order. No hashing or alphabetical reordering is introduced, so the scene matches the visible roster exactly.
- Hub-level values are reused from existing calculations instead of being recalculated.
- Speech bubbles are rebuilt from the eligible activity map on every sync, guaranteeing that an agent without current activity has no bubble.
- The activity panel is embedded in the roster panel so no new layout region or breakpoint is introduced.

Risks and handling notes:

- Development must clear g#kantor-desks, g#kantor-agents and g#kantor-bubbles before redrawing, but not g#kantor-floor.
- Bubble matching depends on entry.who equaling the agent name. The Lead Orchestrator is on the roster and has its own desk, so a journal line in its name bubbles it like any other agent; a line whose who is not the name of a roster agent (the owner, for example) belongs to nobody and draws no bubble.
- The SVG scales automatically, but the 46 by 38 unit pitch floor means an exceptionally large roster could crowd. Geometry scaling at 0.65 is the fallback.
- tools/ui_verify.js and the Playwright MCP script do not share code, so both must receive the new screen and lose the canvas assertion.
- Site name is shown in an overlay that may be hidden until the first successful live call; readiness waits for kantor status text instead.
- This document is design only. Acceptance starts after Development completes implementation and records browser evidence.

## 11 Acceptance verification

The client acceptance run for this specification, with the browser evidence
for every criterion, is recorded in `docs/kantor-acceptance-verification.md`.

## 12 Phone-layout amendment (2026-11-04)

The phone layout of the console was wrong in four ways: the name plates sat on
the floor lane in front of a desk, which is exactly where the person of the
next row stands, so every plate landed on somebody's head; the speech bubbles
were drawn over the people behind them; the third objective chip was scrolled
out of sight; and the header status was cut off behind an ellipsis. The
changes below fix those four defects. They change §5 and §7 of this
specification; everything else stands.

1. **The name plate sits on the desk, not in front of it.** The plate is drawn
   at `deskY + 1` with height 13 and its text baseline at `deskY + 11`, so it
   covers the front edge of its own desk and nothing else. The floor lane
   between two rows of desks is 21 units high and the person of the next row
   reaches up into it, so a plate there always landed on a head. On the desk
   there is nothing but the desk.
2. **The speech bubbles are gone.** In an isometric grid at this pitch there is
   no free space above a head: the person two rows back reaches down into the
   band where a bubble has to sit, and the people one row back reach across
   it. A bubble could therefore only be drawn on top of somebody. The
   information is not lost — the activity feed under the room shows the same
   lines in full — and a person who spoke in the last 30 minutes now gets a
   lit-up plate (accent stroke) so that it is still visible who is talking.
   The `g#kantor-bubbles` group and `drawKantorBubble()` no longer exist.
3. **The room is framed to the top.** `preserveAspectRatio` on `#kantor` is
   `xMidYMin meet`, so the room sits under the status chips and the empty
   band falls behind the game HUD instead of above the room.
4. **The scene takes the height the room needs.** At 820px and below the
   scene wrapper is `height: min(calc(62vw + 140px), 52vh)` and the roster
   takes the rest of the column, so the roster is not squeezed to 38vh.

The phone rules of the shared shift layer are in `public/shift-layer.css` and
are shared byte for byte with the Harbor office: at 680px and below the
objective row shares the width of the phone (`flex: 1 1 0`, `min-width: 0`,
`overflow: visible`) instead of scrolling a chip out of sight, and the header
status wraps onto two lines (`white-space: normal`) instead of being cut off.
The overlay chips are opaque (`rgba(15,23,42,0.93)`) so that the room behind
them cannot bleed through.

The measure for the plates is `kantorNameCount` (`#kantor .name-node`), which
replaces `kantorBubbleCount`.

## 13 Withdrawal of the 2D room (2026-11-04)

The 2D isometric room described in §2–§12 is not in the console any more. The
owner asked for the Foundry console to look like the Harbor office, and it now
does: `public/index.html` is the shared 3D office console, byte for byte the
same file the Harbor office serves. Both offices therefore draw the same
office view — rooms, desks, people, the inspector card and the HUD/Roster
toggles — and the engine's vocabulary decides what the rooms are called: a
company is laid out by department, a delivery office by phase.

The console is data-driven, so nothing of the office's own is lost in the
change. Foundry's seventeen roles are seated in the phase rooms the engine
names (Planning, Analysis, Design, Development, Review, Deployment,
Operations) with Support and Break Room on the plate, its roster is grouped
by phase, and the shift game runs on the same board as before.

The phone work of §12 is kept where it belongs: the shared shift layer
(`public/shift-layer.css`, byte-identical in both offices) still gives the
objective chips the full width of the phone and still wraps the header
status; the console's own rules in `public/index.html` are the ones the
Harbor office already had.

§2–§12 are kept as the record of the 2D room. They are not a description of
the live console.

## 14 Framing the office against the HUD (2026-11-04)

The shared console draws the office on a floor plate that is larger than the
rooms on it, so that the office has a ground to stand on. Two changes came
out of looking at it on a phone:

1. **The frame is set on the rooms, not on the plate.** The margin around the
   rooms was in the picture, and the office was smaller than it had to be.
   The camera now fits the rooms themselves; the plate's margin simply runs
   off the edge.
2. **The office stands clear of the HUD.** The shift bar lies over the foot
   of the scene, so the room that would be drawn there was behind it. The
   camera's view is offset by half the bar's height — an offset shifts the
   picture inside the canvas, while moving the camera would tilt it and take
   the office with it. Half the bar is enough, because the bar is opaque at
   its foot and transparent at its top. The offset is reapplied whenever the
   bar changes size, so the office stays clear of the objectives when they
   wrap on a phone.

`window.officeStatus().scene.hudLiftPx` reports the offset in pixels, which
is what a browser check asserts on.
