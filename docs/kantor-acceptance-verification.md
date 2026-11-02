# Acceptance verification — Kantor (proj_y6mru0)

Verifier: the client acceptance run for Harbor project `proj_y6mru0`
("Kantor: port the 2D isometric office view into the Harbor console"), task
`task_t75zzz`. Subject: the eight acceptance criteria of this office's
`kantor-brief.md` (the same eight originally verified against Foundry as
`proj_37zoat`).

Every check below was run against the live Harbor console
(`http://127.0.0.1:9013`, Harbor owner credential) on the running
`virtual-office-stocks.service`. No fixture state was used; the roster, the
counts and the activity journal are the ones the office reported while the
check ran.

The two acceptance paths of `docs/ui-verification.md` were both used:

- the repeatable sweep `tools/ui_verify.js` (Chromium, driven directly, default
  `:9013`, commit `796dbad`), and
- the Playwright MCP server (`@playwright/mcp --headless`, the script in
  `.playwright-mcp/owner-console.js` run through `browser_run_code_unsafe`).

The criteria that ask about the drawn room are checked by a third path: a
browser probe that reads the live DOM and the live API in the same page and
compares them (roster ids, activity journal, board counts). The probe result
is `/tmp/opencode/probe-h.json`. The live-browser appetite is also covered by
two screenshots attached to `task_t75zzz`.

## ac_1 — the room is inline SVG/CSS and loads nothing external

`tools/ui_browser.js` opens the route list from the browser probe. Every
request the console makes goes only to `http://127.0.0.1:9013/`; the external
request list is empty, so no external image, font or script is fetched:

```
external requests: []
requests: only http://127.0.0.1:9013/... (page, bundled assets, /api/*)
```

## ac_2 — every agent of the live state is drawn exactly once

`/api/agency/state` reports 21 roster entries. The drawn scene and the roster
panel agree, and no id is drawn twice:

```
drawn = 21   drawnUnique = 21   names = 21   desks = 21
rosterCards = 21   sameSet (scene ids == roster ids) = true
```

## ac_3 — a bubble for every agent with a 30-minute activity line, none for the others

The activity journal newer than 30 minutes was read from
`/api/agency/activity` and compared with the rendered bubbles. Nine agents in
the window each got one bubble; twelve agents with no recent line got none:

```
expected bubbles (roster name matches a line in the window): 9
rendered bubbles: ["po", "be", "da", "aie", "trader", "fin", "mm", "rm", "bdc"]
bubbleMatches = true
agents without a line in the window: 12      of those, with a bubble: []
```

## ac_4 — the status bar matches `/api/agency/state`

```
status bar:   "active + background"   active tasks 10   active sprints 3
/api/agency/state: open tasks 10        active sprints 3
```

The bar is bound to the same board the rest of the console uses, so the two
numbers are the same numbers (activity panel children = 8).

## ac_5 — no horizontal scrollbar at 1440x900 and at 390x844

```
1440x900:  documentElement.scrollWidth 1440 == clientWidth 1440
390x844:   documentElement.scrollWidth  390 == clientWidth  390
mobile    kantor canvas 0, keyGateVisible false
```

## ac_6 — no three.js import, no CDN reference, and the room draws with the CDN unreachable

```
$ grep -niE "three|jsdelivr|unpkg|cdn\.|importmap" public/index.html
(no output)
$ grep -rniE "three\.module|jsdelivr|unpkg" public/
(no output)
```

With every request that does not start with `http://127.0.0.1:9013/` aborted
in the browser, the room still draws: 21 agent nodes, 21 name plates, 21
desks, the activity panel filled, 0 `<canvas>` elements, no console errors:

```
desktop-cdn-blocked: drawn 21, names 21, desks 21, canvas 0, bubbles 9, errors []
```

## ac_7 — `tools/ui_verify.js` exits 0 with the Kantor screen defined

```
$ node tools/ui_verify.js
  PASS  desktop/dashboard
  PASS  desktop/kantor
  PASS  desktop/office
  PASS  desktop/menu
  PASS  mobile/dashboard
  PASS  mobile/kantor
  PASS  mobile/office
  PASS  mobile/menu

8 passed, 0 failed — screenshots in /home/stocks/virtual-office/.playwright-mcp/ui
$ echo $?
0
```

## ac_8 — a browser check through the Playwright MCP server, with a screenshot reference

The MCP server was started headless and asked to run the office's own script
through `browser_run_code_unsafe`. The script carries a console session (not the
owner credential) and judges the same four screens as the sweep:

```
dashboard  ok=true  failures=[]  consoleErrors=[]
kantor     ok=true  failures=[]  consoleErrors=[]  kantorNodeCount=21  kantorBubbleCount=9  canvasCount=0  rosterCards=21  activityKids=8  keyGateVisible=false
office     ok=true  failures=[]  consoleErrors=[]  kantorNodeCount=21  canvasCount=0  keyGateVisible=false
menu       ok=true  failures=[]  consoleErrors=[]  keyGateVisible=false
```

Screenshots of the room taken by that MCP run and kept as evidence:
- `evidence/task_t75zzz/mcp-kantor.png` served at
  `http://127.0.0.1:9013/api/agency/task/task_t75zzz/attachment/mcp-kantor.png`
- `evidence/task_t75zzz/mcp-office.png` served at
  `http://127.0.0.1:9013/api/agency/task/task_t75zzz/attachment/mcp-office.png`

The office's own sweep shots are next to them under
`.playwright-mcp/ui` (`desktop-kantor.png`, `mobile-kantor.png`, etc.).

## Result of the Harbor run

- One component region was verified and found clean: the key gate remains
  hidden when the office has already minted a Harbor console session
  (commit `a6af33a`, behaviour pinned by `ui_verify`).
- `tools/ui_verify.js` now defaults to Harbor (`:9013`, commit `796dbad`), so
  the repeatable sweep and the office's own tick verify the right console.
- Task `task_t75zzz` and project `proj_y6mru0` are both `done`: the code
  deliverable ref is `829f8b3`, the Foundry implementation it mirrors is
  SHA `0b979f9`, and all eight acceptance criteria verify met with
  `metBy = [task_t75zzz]`.

## One behaviour worth knowing

The status bar, the bubbles and the activity panel are filled by the console's
first live sync with the office. Until that call lands the console shows its
placeholders ("offline", "0"). The first call after the service has been
idle takes a few seconds; the console then converges within one poll cycle
and stays correct. The checks above were taken after convergence, and the
browser probe waits for the bar to agree with `/api/agency/state` before it
reads anything.

## Postscript — rollback

After acceptance the owner requested the previous 3D Roblox office view instead.
Harbor was rolled back to the Roblox view (commit `01a0753`); the 3D view is now
the accepted live UI under project `proj_e751y0` / task `task_vxqj13`. This
verification record is retained as the history of the Kantor acceptance pass.
