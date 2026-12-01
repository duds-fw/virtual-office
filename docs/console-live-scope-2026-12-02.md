# The console's live list still shows the host's sessions, not this office's

**Date:** 2026-12-02
**Raised by:** the tick that fixed the office's session observation
(`task_g1jfrh`, commit `ec076f8`)
**Status:** open — parked as board work, not fixed in this tick

## What is still wrong

The office closed its journal and its health report to this office's own session
tree on 2026-12-02. One surface of the same observation was left open, and it is
the one the owner actually looks at.

`server.js` `mapSessions()` takes the first 30 sessions of the host's session
list and publishes them, with their title, agent and outcome, in the live
payload of `GET /api/opencode/live`. The host's OpenCode server is shared with
another office — that office's autopilot session (`ses_dcd83ba21ffeg1ZLARQJZw`,
title "Virtual Office Autopilot") sits on the same host as this office's
(`ses_dcdb95282ffebZXsXhegL9mQMq`, the root in `state/autopilot_session.json`).
So the sessions the other office's delegations create are listed in this
office's console, under this office's name.

Two offices' work in one console is not a cosmetic defect: the console is the
owner's window into this office, and the office's own standing rule is that a
session outside this office's tree is another office's business.

## Why it was not fixed in the same tick

Two reasons, both about doing it once and doing it right.

1. **The live list and the token accounting read the same list.** The
   accounting is already scoped correctly: `fetchTokenUsage()` (`server.js`
   ~L1952) builds a root set of `ACTIVE_SESSION_ID` and the autopilot session
   from `state/autopilot_session.json`, then grows the same descendant closure
   that the fix added for the journal. The office's spend is already counted
   against its own roots only. Scoping the *display* therefore has to keep the
   two consistent — the display and the accounting must agree about which
   sessions are this office's, or the owner sees a list that does not add up to
   the bill. The closure that both use is now written twice in the file; it
   should be written once.
2. **The live list is client-visible.** The acceptance evidence for a change
   to what the console renders is a browser check through the playwright MCP
   server (`node tools/ui_verify.js`), not a hand-rolled HTTP assertion. That
   check was not run in the tick that fixed the journal, and a fix without its
   evidence is not a fix.

## What to do

One change, in this order:

1. Own the closure once. `officeSessionIds()` (`server.js` ~L1786) is the
   function that answers "is this session the office's own?". `fetchTokenUsage()`
   should ask it instead of growing a second closure of its own, and the live
   list should filter with it. One rule, one place, one answer.
2. Decide what the console shows at the top of the tree. The accounting roots
   on `ACTIVE_SESSION_ID` (the owner's chat session) as well as the autopilot
   session; the journal roots on the autopilot session alone. The console
   should show the office's own sessions — the owner does not need the other
   office's — and the decision on which roots the display uses is the owner's
   to make if the two lists would otherwise disagree.
3. Prove it in a browser: `node tools/ui_verify.js`, plus a case in
   `tools/live_payload_test.js` that fails on the old code and passes on the
   new one — a foreign session is not in the live payload, an own session is.

The journal's historic foreign entries stay. `state/activity.jsonl` is
append-only and is never rewritten; a past event is a past event.

## Related

- `docs/agency-decisions.md` §D9.3 — the journal records this office's own
  work (the rule this tick enforced on the journal and the health report).
- `docs/agency-decisions.md` §D9.6 — a read that reaps nothing reaps nothing.
- `AGENTS.md` — the standing rule: the office observes its own sessions, and a
  read does not write.
