# UI verification on this host

The office's standard: a change a client can see is not accepted until it has
been looked at in a **real browser**. This document is how that is done here.

This host is a headless Linux server. There is no desktop environment, no X11
and no virtual display, and none may be installed. The browser is Chromium in
headless mode; WebGL falls back to software rendering, which is enough for the
console's 3D scene.

Two paths read the same screen definitions:

| path | what it is | when to use it |
| --- | --- | --- |
| `node tools/ui_verify.js` | a repeatable sweep over every screen, desktop and phone | while developing, and as a regression check |
| the **playwright** MCP server | the acceptance evidence | when a task's acceptance needs a browser check |

## The pieces

- `tools/ui_browser.js` — the only place that knows how to drive a browser
  here: it finds the Chromium binary and the Playwright driver, launches the
  browser, opens the console with owner authority, and writes the script the
  MCP server runs.
- `tools/ui_screens.js` — the screens of the console and what each must show,
  as data. Both paths judge a screen from this one definition.
- `tools/ui_verify.js` — the sweep.

Discovery is not hardcoded to `/root`: `PLAYWRIGHT_BROWSERS_PATH` and
`PLAYWRIGHT_CORE_PATH` win, then the per-user cache, then a system Chromium.

## Setup

Chromium and its shared libraries come from Playwright:

```sh
npx -y playwright@latest install --with-deps chromium
```

Check that the host can drive a browser:

```sh
node tools/ui_verify.js --doctor
```

It reports the driver, the Chromium binary, the missing shared libraries, the
font count and whether a `DISPLAY` is set. It exits non-zero when something
is missing.

## The sweep

```sh
node tools/ui_verify.js                    # every screen, desktop and phone
node tools/ui_verify.js --view office      # one screen
node tools/ui_verify.js --no-mobile        # desktop only
node tools/ui_verify.js --base-url http://127.0.0.1:9012
node tools/ui_verify.js --list             # the screens it knows
```

The office is started for the run when it is not already answering, and
stopped again at the end. One browser serves the whole run — one context per
viewport, one page for every screen — which is both cheaper than a browser per
screen and closer to how a person reads the console.

Each screen is judged three ways, and passes only when all three agree:

1. the DOM is inspected for the things the screen must actually contain;
2. a full-page screenshot is written to `.playwright-mcp/ui/`;
3. the browser console is watched, and any error fails the screen.

A screen may ask for more than one picture. The menu is a scrollable panel, so
the panels its checks read are not all in the first picture; it is captured
again with the panel scrolled (`desktop-menu-lower.png`).

The result is printed per screen and written to `.playwright-mcp/ui/report.json`
with the measurements behind every check. The exit code is non-zero when a
screen failed.

## The acceptance path (MCP)

The office's rule is that acceptance evidence is a browser check through the
**playwright** MCP server. `tools/ui_verify.js` writes the script the MCP
server runs:

```
.playwright-mcp/owner-console.js
```

Run it through the MCP server:

```
browser_run_code_unsafe({ "filename": ".playwright-mcp/owner-console.js" })
```

It returns a JSON string: for each screen, whether it passed, the checks that
failed, the console errors, and the measurements. It also writes
`.playwright-mcp/ui/mcp-<screen>.png`.

Re-run `node tools/ui_verify.js` after any change to the console: it rewrites
the script, so the MCP path never judges an older definition. The directory is
gitignored and the script must stay out of version control — it carries a
credential.

The MCP server must be started in headless mode. The pinned configuration in
`~/.config/opencode/opencode.jsonc` passes `--headless`; without it, a stray
`DISPLAY` in the environment makes the server try to open a headed browser,
which cannot work here.

## Credentials

The console needs the owner's credential. The permanent secret never leaves
the disk and never enters a transcript:

- the sweep reads it from `~/.config/virtual-office/owner.secret` — or from
  `AGENCY_OWNER_SECRET_FILE` when the shell sets it — and passes it to the
  console in `sessionStorage`, exactly as a person does when pasting the key
  into the console. Before it opens a browser the sweep checks that credential
  against the running office and stops with one line when the office does not
  accept it; the live office reads `~/.config/virtual-office/owner.secret`,
  because it is started without `AGENCY_OWNER_SECRET_FILE`;
- the MCP script carries a **console session** — a short-lived bearer
  credential for the console alone, minted by the office — not the owner
  secret. A session that has gone stale shows up as the key gate and as a
  failed check; re-running the sweep mints a new one.

The credential is sent only to the office's own origin. It must not ride along
on other requests: the console loads three.js from a CDN, and a blanket header
puts the credential on that cross-origin request, whose CORS preflight the CDN
rejects — the 3D scene then never starts.

## Defining a screen

`tools/ui_screens.js` describes each screen as data:

- `enter` — the steps that put the console into the state the screen is read in;
- `ready` — the conditions that must hold before the screen is read;
- `measures` — what to read out of the page;
- `checks` — what must hold of those measurements;
- `captures` — any further pictures the screen needs.

`ready` is the part that matters. A screen is read when its data has arrived,
not after a fixed pause, because a fixed pause makes the check a race: the
console's panels are filled from the API, and `/api/agency/capacity` alone
takes about a second.

**A `ready` condition must name content the app actually fills.** A selector
that matches static markup is satisfied before any data arrives, and the
screen is then read too early. `#capGrid` is the example: its five cards are
in the served HTML, so waiting for it to have children waits for nothing,
while `#capHealth` inside it is empty until the capacity read lands.

The kinds available for a condition:

| kind | the element is ready when |
| --- | --- |
| `children` | it has at least one child |
| `text` | it has non-empty text |
| `text-in` | its text is one of the listed values |

A check reads a measurement and compares it: `truthy`, `falsy`, `eq`, `neq`,
`gte` or `in`.

## Troubleshooting

| symptom | cause | what to do |
| --- | --- | --- |
| `no Playwright driver found` | the driver is not installed | `npx -y playwright@latest install --with-deps chromium` |
| `no Chromium found` | no browser binary | same command |
| `missing libraries: …` | the browser's shared libraries are absent | same command (`--with-deps`) |
| the key gate shows in a screenshot | the credential did not arrive | check `~/.config/virtual-office/owner.secret`; re-run the sweep to mint a new session |
| the sweep stops with `wrong credential: …` before it opens a browser | the shell carries an `AGENCY_OWNER_SECRET_FILE` the running office does not read | unset it — the live office reads `~/.config/virtual-office/owner.secret` — and run the sweep again |
| the 3D scene is empty | three.js was not fetched | the CDN must be reachable; the canvas is appended by three.js, so the office screen waits for it |
| a check fails only sometimes | a `ready` condition names static content | see "Defining a screen" |
| the MCP server opens no browser | it was started headed | keep `--headless` in the MCP configuration |
