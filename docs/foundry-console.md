# FOUNDRY — the office console

FOUNDRY is the office's own product surface: the screens the owner reads on a
desktop or a phone, driven by the live engine state. It replaced the earlier
JARVIS console on port 9012; the old `public/jarvis.js` and `public/jarvis.css`
are gone.

## The layers

| File | What it owns |
|---|---|
| `public/index.html` | The shell only: sidebar, topbar, search, bell, content slot, tab bar, drawer, key gate. |
| `public/app.js` | The product: router, the twelve screens, the components (orb, network, lifecycle band, donut, chart), polling, and the auth gate. |
| `public/app.css` | The design system the mockups draw: breakpoints at 1180 / 900 / 560 px, `.fd-desktop-only` and `.fd-mobile-only`. |
| `public/model.js` | The honest model: one view of the office's state, in the engine's own vocabulary (`doneStatuses`, `blockedStatuses`, `readyStatuses`, …). |
| `public/shift-layer.js` / `.css` | Harbor Shift. Off by default; loaded lazily from Settings. It measures this office's live board and journal — see `docs/shift-layer-on-this-office.md`. |
| `public/manifest.webmanifest`, `public/sw.js` | The PWA. The service worker is network-first and never caches `/api/`. |

`model.js` is the only place that reads the API and turns it into what a screen
shows. A screen never invents a state: if the office is idle the Command
Center says so ("Nothing is in flight") and shows the last deliveries, and the
simulation drill is a labelled switch in Settings, off by default.

## The screens

`home` (Command Center) · `projects` · `project` · `agents` · `offices` ·
`organization` · `analytics` · `execution` · `activity` · `settings` ·
`integrations` · `more`.

Each is a hash route (`#/projects`, `#/project/<id>`), so a screen can be
linked to and reloaded.

## Verification

The screens are described once, as data, in `tools/ui_screens.js`, and both
paths read that definition:

- the repeatable sweep: `node tools/ui_verify.js` — every screen, desktop and
  phone, with the browser console watched for errors;
- the feature harnesses: `tools/ui_degraded_check.js` (the console with the
  GPU gone), `tools/ui_shift_gate_check.js` and `tools/ui_shift_check.js`
  (the Harbor Shift layer this console ships); the shift check runs its proof
  (`tools/ui_shift_proof.js`) against an isolated office of its own making, so
  it leaves no task and no journal entry in this office's record;
- the MCP path: `tools/ui_verify.js` writes `.playwright-mcp/owner-console.js`,
  which the Playwright MCP server runs; the script carries a console session
  cookie, never the owner credential.

A check that could not run is a failure, not a skip: a green run means the
property was proved.

The office must be restarted for a change to `server.js` (the asset build id
and the `__BUILD__` templating live in the running process). The console's
assets are never cached, so a changed file is a new URL for the edge.
