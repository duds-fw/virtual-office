<!-- office:board-history-record -->
# The console's live list still shows the host's sessions, not this office's

**Date:** 2026-12-02
**Raised by:** the tick that fixed the office's session observation
(`task_g1jfrh`, commit `ec076f8`)
**Status:** **fixed** — `task_h3zdvo`, commit `2519caf` (code) — see *What was done*

## What was wrong

The office closed its journal and its health report to this office's own session
tree on 2026-12-02. One surface of the same observation was left open, and it is
the one the owner actually looks at.

`server.js` `mapSessions()` took the first 30 sessions of the host's session
list and published them, with their title, agent and outcome, in the live
payload of `GET /api/opencode/live`. The host's OpenCode server is shared with
another office — that office's autopilot session (`ses_dcd83ba21ffeg1ZLARQJZw`,
title "Virtual Office Autopilot") sits on the same host as this office's
(`ses_dcdb95282ffebZXsXhegL9mQMq`, the root in `state/autopilot_session.json`).
So the sessions the other office's delegations create were listed in this
office's console, under this office's name.

Two offices' work in one console is not a cosmetic defect: the console is the
owner's window into this office, and the office's own standing rule is that a
session outside this office's tree is another office's business.

**Before-measurement:** the live payload published 30 sessions; exactly 1 of
them was from this office's tree.

## Why it was not fixed in the same tick

Two reasons, both about doing it once and doing it right.

1. **The live list and the token accounting read the same list.** Scoping the
   *display* has to keep the two consistent — the display and the accounting
   must agree about which sessions are this office's, or the owner sees a list
   that does not add up to the bill. The closure that both use was written
   twice in the file; it should be written once.
2. **The live list is client-visible.** The acceptance evidence for a change
   to what the console renders is a browser check through the playwright MCP
   server (`node tools/ui_verify.js`), not a hand-rolled HTTP assertion. That
   check was not run in the tick that fixed the journal, and a fix without its
   evidence is not a fix.

### A correction to this document

This finding originally claimed that the accounting "is already scoped
correctly" and that it "grows the same descendant closure that the fix added
for the journal". **That was wrong.** The accounting's closure was its own, and
it was narrower than the journal's: it added a session only when the session's
*direct parent* was a root, so a delegated session's own children (depth 2 and
deeper) were never counted. The accounting was scoped to the right roots and
the wrong depth. The fix below made both paths use one closure, and the
accounting therefore changed with it.

## What was done

One change, in this order:

1. **Own the closure once.** `officeSessionIds()` (`server.js`) is the function
   that answers "is this session the office's own?". It now takes the roots it
   grows from and returns a **map** — every session of the tree, mapped to the
   root it descends from, so the bill can still attribute a session's spend to
   a root. The journal and the stuck-subagent rule call it with the default
   (the office's autopilot session alone), so their behaviour is unchanged.
   `fetchTokenUsage()` and the live list call it with `accountingRoots()` —
   the owner's chat session (`ACTIVE_SESSION_ID`) plus the autopilot session.
   One rule, one place, one answer.
2. **Filter before the slice.** `mapSessions(sessList, own)` filters the whole
   host list down to this office's own sessions and *then* takes 30. Sliced
   first, the host's sessions crowd this office's own out of the console —
   the same bug in a new place.
3. **The bill and the console name the same sessions.** Both are grown from
   `accountingRoots()` through the same closure, so the live list and the
   token accounting cannot disagree about what this office did.

The console's live list now shows this office's own sessions only. The
journal's historic foreign entries stay: `state/activity.jsonl` is append-only
and is never rewritten; a past event is a past event.

## The accounting changed too, and this is the deviation

Because the two paths now share one closure, the accounting counts what the
old closure missed: **sessions at depth 2 and deeper under the office's roots**
(a delegated session's own children) now count against the office's spend.

- Measured on this host on 2026-12-02, with the live session list: the old
  closure counted **3 sessions / 1,133,758 tokens**; the new closure counts
  **3 sessions / 1,133,758 tokens** — **0 newly counted**. No session of that
  depth existed under the office's roots at the time of measurement.
- The direction is the safe one: the office now counts *more* of its own spend,
  never less, and the per-role attribution of the sessions it already counted
  is unchanged (a session still charges the root it descends from).

The deviation is recorded here and in the commit message rather than silently
absorbed, because the bill's numbers can move when the tree grows deeper.

## Evidence

- `node tools/live_payload_test.js` — **31 passed, 0 failed**. The new block
  (AC4, 9 cases) covers: a foreign session is not in the live payload, an own
  session is, the slice to 30 happens after the filter (foreign sessions can
  no longer crowd out the office's own), and the payload carries the office's
  own active run.
- **Old-code proof** — with `server.js` reverted to `HEAD`, the same test file
  gives **27 passed, 4 failed**: the four new scoping cases fail on the old
  code and pass on the new one. The accounting cases (total 2600;
  `orchestrator_lead` 1200, `devops_sre` 900, `orchestrator` 500) pass on both,
  which is the attribution-unchanged proof above.
- `node tools/ui_verify.js` — **24 passed, 0 failed** (headless Chromium, all
  screens, desktop and mobile): the browser check the client-visible change
  requires.
- `node tools/service_drift_check.js` — green after the service was restarted
  on the serving commit.

## Related

- `docs/agency-decisions.md` §D9.3 — the journal records this office's own
  work (the rule this tick enforced on the journal, the health report and the
  console's live list).
- `docs/agency-decisions.md` §D9.6 — a read that reaps nothing reaps nothing.
- `AGENTS.md` — the standing rule: the office observes its own sessions, and a
  read does not write.
