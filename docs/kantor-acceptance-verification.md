<!-- office:board-history-record -->
# Acceptance verification — Kantor (proj_37zoat)

> **Historical record (2026-11-04).** The 2D isometric Kantor room that this
> document verifies is no longer in the console. The office went back to the
> shared 3D office console — the same `public/index.html` the Harbor office
> serves — so both offices show the same office view. The checks below are
> kept as the record of that project; the live console is verified by
> `tools/ui_verify.js`, `tools/ui_shift_gate_check.js` and
> `tools/ui_shift_check.js` — the last of which runs its browser proof
> (`tools/ui_shift_proof.js`) against an isolated office of its own making, so
> it writes no task and no journal entry into this office's record.

Verifier: the client acceptance run for Foundry project `proj_37zoat`
("Kantor: replace the 3D office view with the 2D isometric room"), task
`task_7g48wk`. Subject: the eight acceptance criteria of `docs/kantor-brief.md`.

Every check below was run against the live Foundry console
(`http://127.0.0.1:9012`, owner credential) on the running service. No fixture
state was used; the roster, the counts and the activity journal are the ones
the office reported while the check ran.

The two acceptance paths of `docs/ui-verification.md` were both used:

- the repeatable sweep `tools/ui_verify.js` (Chromium, driven directly), and
- the Playwright MCP server (`@playwright/mcp --headless`, the script
  `.playwright-mcp/owner-console.js` run through `browser_run_code_unsafe`).

The criteria that ask about the drawn room are checked by a third path: a
browser probe that reads the live DOM and the live API in the same page and
compares them (roster ids, activity journal, board counts).

## ac_1 — the room is inline SVG/CSS and loads nothing external

Every request the console makes is recorded in the browser probe. On the
office screen: **10 requests, all to `http://127.0.0.1:9012/`, 0 external**
(the page itself, three `/assets/*.png` marks that the office itself serves,
and six `/api/*` calls). No external image, font or script is fetched.

```
external requests: []
requests: 10   (all http://127.0.0.1:9012/…)
```

## ac_2 — every agent of the live state is drawn exactly once

`/api/agency/state` reports 17 roster entries. The drawn scene and the roster
panel agree, and no id is drawn twice:

```
drawn = 17   drawnUnique = 17   names = 17   desks = 17
rosterCards = 17   sameSet (scene ids == roster ids) = true
```

## ac_3 — a bubble for every agent with a 30-minute activity line, none for the others

The journal entries newer than 30 minutes were read from
`/api/agency/activity` and compared with the rendered bubbles. The only
entries in the window are journal lines of the Lead Orchestrator (`who =
"Orchestrator"`, 6 lines) and of the owner (`who = "Owner"`, 2 lines). The
owner is not a roster agent, so those lines attach to nobody.

```
entries in window: Orchestrator 6, Owner 2
expected bubbles (roster name matches a line in the window): ["orch"]
rendered bubbles: ["orch"]        bubbleMatches = true
agents without a line in the window: 16      of those, with a bubble: []
rendered bubble text: "delegation closed on ses_e681b4281ffemeuJLjFDE1BNM7 (served)"
```

## ac_4 — the status bar matches `/api/agency/state`

```
status bar:   "active + background"   active tasks 1   active sprints 8
/api/agency/state: open tasks 1        active sprints 8
```

The bar is bound to the same board the rest of the console uses, so the two
numbers are the same numbers.

## ac_5 — no horizontal scrollbar at 1440x900 and at 390x844

```
1440x900:  documentElement.scrollWidth 1440 == clientWidth 1440
390x844:   documentElement.scrollWidth  390 == clientWidth  390
```

## ac_6 — no three.js import, no CDN reference, and the room draws with the CDN unreachable

```
$ grep -niE "three|jsdelivr|unpkg|cdn\.|importmap" public/index.html
(no output)
$ grep -rniE "three\.module|jsdelivr|unpkg" public/
(no output)
```

With every request that does not start with `http://127.0.0.1:9012/` aborted
in the browser, the room still draws: 17 agent nodes, 17 name plates, 17
desks, the activity panel filled, 0 `<canvas>` elements, no console errors.

```
desktop-cdn-blocked: drawn 17, names 17, desks 17, canvas 0, svg#kantor 1, errors []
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

8 passed, 0 failed — screenshots in /home/opencode/virtual-office/.playwright-mcp/ui
$ echo $?
0
```

## ac_8 — a browser check through the Playwright MCP server, with a screenshot reference

The MCP server was started headless and asked to run the office's own script
through `browser_run_code_unsafe`. The script carries a console session (not
the owner credential) and judges the same four screens as the sweep:

```
dashboard  ok=true  failures=[]  consoleErrors=[]
kantor     ok=true  failures=[]  consoleErrors=[]  kantorNodeCount=17  kantorBubbleCount=1  canvasCount=0  rosterCards=17  activityKids=8  keyGateVisible=false
office     ok=true  failures=[]  consoleErrors=[]  kantorNodeCount=17  canvasCount=0  keyGateVisible=false
menu       ok=true  failures=[]  consoleErrors=[]  feedKids=40  boardLen=53  metricsLen=404  workloadKids=18  clientLen=78
```

Screenshot of the room taken by that MCP run and kept as evidence:
`.playwright-mcp/evidence/kantor-office-9012-mcp.png` (the office's own
sweep shots are next to it: `kantor-sweep-desktop.png`,
`kantor-sweep-mobile.png`).

## One defect was found and fixed during the check

The console locked its tab from `sessionStorage` alone: it called
`showKeyPanel()` at boot whenever the tab held no owner key, even when the
office had already minted a console session for that browser. A browser that
was handed a valid session was therefore shown the key gate, and the MCP
acceptance path could never pass its "no key gate" check.

The console does not decide whether it is locked — the office does. The lock
now follows the office's own answer: `apiFetch` opens the panel on a 401.
The change is in `public/index.html` (commit `fix(console): let a console
session unlock the tab`).

## One behaviour worth knowing

The status bar, the bubbles and the activity panel are filled by the
console's first live sync with the office. Until that call lands the console
shows its placeholders ("offline", "0"). The first call after the service has
been idle takes a few seconds; the console then converges within one poll
cycle and stays correct. The checks above were taken after convergence, and
the browser probe waits for the bar to agree with `/api/agency/state` before
it reads anything.
