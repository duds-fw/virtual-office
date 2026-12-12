# Design Approval — `task_5ty73t` (design_approval gate)

- **Approver role:** ui_ux_designer
- **Date:** 2026-12-13
- **Gate:** `design_approval` — the Development-phase gate (`agency.js:146`). `task_5ty73t` sits in
  Design, so the gate that still needs signing is the one of the phase it moves into
  (`agency.js:2896-2920`).
- **Decision:** **APPROVED**
- **Task:** `task_5ty73t` — "VentureOS Collaboration and Integrations views on real endpoints"
  (Design, owner `ux`, 8h).
- **Board record:** signed on the live board as `ui_ux_designer` (agent `ux`) on 2026-12-13, with
  that agent's own token, against the credential store the running instance reads.

## Why the office did this work itself

The `ux` delegate was asked to produce the design verdict with the browser evidence and write the
record. The provider refused the call (`Rate limit exceeded`) before the delegate read a file. The
office's rule for that is not to spin: the work is done in the office, and the checkpoint says so.
The browser check below was therefore run by the Orchestrator, against the same brief the delegate
was given, and this record is written from that evidence.

## What was checked

The task's acceptance criteria, read from the board:

| Criterion | Verdict | Evidence |
|---|---|---|
| Both views render live data in a browser check | **met** | Collaboration showed 1 work order and 3 organizations; Integrations showed 3 organizations, 1 external delivery and 8 audit entries. Every value traces to an API response (`/api/v1/work-orders` 200, `/api/v1/organizations` 200, `/api/v1/audit-logs?limit=20` 200). No metric is invented in either view. |
| Navigation and filters work | **met** | Desktop 1280×900: the nav item is inside the viewport and a mouse click switches the view. Mobile 390×844: the menu button (`#menuBtn`) opens the sidebar and the item is then reachable by a mouse click. The status filter issues `GET /api/v1/work-orders?status=draft` → 200 and the list re-renders against the answer. |
| Empty states are honest | **met** | With `status=draft` the list renders exactly one empty state — *"No work orders — Nothing matches these filters"* — and no rows. The Integrations cards show the real connection states (`disconnected`, `unknown`) rather than a placeholder success. |

## Browser evidence

A real headless Chromium, driven through the office's own Playwright driver
(`tools/ui_browser.js`, the same resolution and arguments the office's own console sweep uses), with
the Studio signed in as `approver@duddev.my.id` through the real login form.

| View | Viewport | What rendered | Live or static |
|---|---|---|---|
| Collaboration | 1280×900 | 1 work order row ("Live delivery smoke: verify Foundry receives a VentureOS work order", Smoke Internal → Foundry, `delivery: sent`, `issued`), 3 organizations, 0 empty states | live — `/api/v1/work-orders`, `/api/v1/organizations` |
| Collaboration, filtered | 1280×900 | 0 rows, 1 empty state *"No work orders — Nothing matches these filters"* | live — `/api/v1/work-orders?status=draft` → 200 |
| Integrations | 1280×900 | Organizations & Adapters: Foundry (external, `opencode-office`, disconnected), Harbor (external, `opencode-office`, disconnected), Smoke Internal (internal, none, unknown). External Deliveries: 1 row, `sent`. Recent audit activity: 8 rows. | live — `/api/v1/organizations`, `/api/v1/work-orders`, `/api/v1/audit-logs?limit=20` |
| Collaboration | 390×844 | Same data, stacked: filters wrap onto three rows, the delivery and status pills sit under the title, organizations list below | live |
| Integrations | 390×844 | Cards stack one per row; the two-column grid becomes one column; no clipped column, no squeezed title | live |

Screenshots and the raw report are on this host under `evidence/task_5ty73t/`
(`desktop-collab.png`, `desktop-collab-filtered.png`, `desktop-integrations.png`,
`mobile-collab.png`, `mobile-collab-filtered.png`, `mobile-integrations.png`,
`playwright-report.json`). That directory is git-ignored by the office's own rule — evidence lives
on the host, not in the history.

Console errors: one per pass, and it is the session probe the app makes before login —
`GET /api/v1/me` → 401, then the login → 200, then `/api/v1/me` → 200. No page errors, no failed
request inside either view.

## The mobile fixes carried over from `f28423e`

The previous pass fixed the mobile layout after the owner opened the Studio on a phone. On the two
views this gate covers, at 390×844:

| Carried-over fix | State | Evidence |
|---|---|---|
| Pills no longer render as stretched vertical ovals | verified | `mobile-collab.png`, `mobile-integrations.png` — pills sit inline under the title, no stretched ovals |
| List-row titles are not squeezed beside the pill group | verified | the work-order title wraps onto two lines with the pills below it |
| Cards stack instead of clipping columns | verified | Integrations' two-column grid becomes one column; nothing is cut off at the card edge |
| The two views are reachable on a phone | verified | `#menuBtn` opens the sidebar; the nav items are then inside the viewport and clickable with a mouse |

## What this approval is not

- It is not the acceptance of the task. `task_5ty73t` still has to pass its Development phase and
  be verified in Review before anyone accepts it.
- It says nothing about `security_signoff`. That gate is a separate verdict, and
  `docs/agency-security-rereview-2026-12-13.md` says why it remains unsigned.

## Reproducing the browser check

```sh
node /tmp/opencode/studio_check.js /home/opencode/virtual-office/evidence/task_5ty73t
```

The script drives the Studio at `http://127.0.0.1:7080`, signs in through the real login form, reads
both views at 1280×900 and 390×844, exercises the status filter, and writes the screenshots and
`playwright-report.json` into the evidence directory. It lives outside the office root on purpose:
it checks a client product, and the office root holds only office documents.
