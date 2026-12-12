<!-- office:board-history-record -->
# The office observes its own sessions through the host's shared window

**Date:** 2026-12-02
**Raised by:** the tick that scoped the console's live list
(`task_h3zdvo`, commit `2519caf`)
**Status:** **fixed** — `task_03030k`, owner `dso` (DevOps/SRE), code commit
`44f7c77` (`feat(sessions): collect the office's own session tree from the
host`)

## What is wrong

The office's own session tree is read out of the host's **shared** session
window. `server.js` `fetchSessions()` asks the host for
`session.list --param limit=60` — the newest 60 sessions of a machine that runs
two offices — and the office then filters that window down to its own sessions
(`officeSessionIds()`).

That window is not a stable place to find the office's own work. The office's
own model router creates **one host session per probe**
(`model-router.js` `probeCandidate()`: `api session.create` with the title
`router-probe`), and the other office on this host runs the same code. The
window therefore fills with probe sessions — on the day of this measurement,
48 of the host's newest 60 sessions were `router-probe` sessions, and the 60
newest spanned about seven minutes.

The office's own real sessions are therefore pushed out of the window within
minutes of their creation. Everything the office observes about itself is
truncated to whatever is still inside that window.

## Measured on 2026-12-02 (live host, this office)

The office's own tree, collected directly from the host
(`session.list --param parentID=<root>` and `session.get --param sessionID=<root>`):

| | |
|---|---|
| own tree | 52 sessions (2 roots + 50 children) |
| own sessions touched today | 5 |
| of those, inside the host's newest-60 window | 2 |
| of those, **outside** the window | **3** |
| the office's own spend today, whole tree | 1,753,965 tokens |
| the office's own spend today, counted by the window | 1,288,383 tokens |
| **the office's own spend today that was never billed** | **465,582 tokens** |

The three missing sessions are this office's own delegations from earlier ticks
today — `Fix savings payload periods`, `Scope office session observation` and
`Fix sprint outlives project`. Their tokens were never counted against any
role's budget.

The console's live list, published from the same window, showed **2 of the
office's 5 own sessions**; the three delegations above were invisible in the
owner's window of the office.

## What the same defect costs elsewhere

The window is not the only reader, and every reader of it inherits the same
truncation:

- **The bill** (`fetchTokenUsage`) — the office's own spend is undercounted.
  The budget check then spends against a number that is too small.
- **The console's live list** (`liveSlowParts`) — the owner sees a fraction of
  the office's own sessions.
- **The run reaper** (`reapStaleGoalRuns`) — a run whose session has left the
  window is not found, and after the idle threshold the office reports it as
  `reaped: session not found`: a claim about the office's own work that is
  false, because the session exists and may still be running.
- **The stalled-delegation recovery** (`recoverStalledDelegations`) — it looks
  for the office's own delegations in the window. A delegation that stalled
  five minutes ago is, on this host, outside the window already: the recovery
  never finds it, so it is never interrupted and the tick that spawned it is
  lost.

## The fix

One owner for the office's own sessions. The host can be asked for them
directly, and the office already knows the shape of the tree:

- `session.list --param parentID=<sessionID>` returns **exactly the children**
  of that session — 4 rows for the office's autopilot root, 46 for the owner
  chat root, and no probe noise at all.
- `session.get --param sessionID=<id>` returns one full row.

So the office asks the host for its own tree instead of filtering the host's
window: the roots themselves (`session.get`), their children
(`session.list --param parentID=`), and any deeper descendant the window still
carries. The collection is cached for a minute, like the session list it
replaces, and it costs at most five host calls.

Two things deliberately do not change:

- The journal and the stuck-subagent rule keep the autopilot root as their
  root — the journal records the office's own spawns, and that rule did not
  change.
- `noteSubagents()` keeps the host window as its input. The journal records a
  spawn that happened; feeding it the whole own tree would let the office
  claim, today, a spawn that happened days ago.

The consequence to name plainly: **the office's bill will rise.** Today the
window counts 1,288,383 tokens of the office's own spend; the own tree counts
1,753,965. That is not new spending — it is spending that was already paid
for and was not counted. The per-role budgets (4,000,000 tokens/day) are not
in reach of that difference.

## What was changed

`server.js`, commit `44f7c77`:

- **`collectOwnSessionRows()`** — one collection of every row the host can be
  asked for about this office: each accounting root by name
  (`api session.get --param sessionID=`), each root's children by name
  (`api session.list --param parentID=`), and the shared window for what those
  queries did not name (a delegation's own child). A row the host named by id
  is never overwritten by a window row. Five host calls at most.
- **`officeSessions()`** — the single owner of that collection: the office's own
  cadence (`SESSION_LIST_TTL_MS`) by default, a fresh collection
  (`maxAgeMs: 0`) for a reader that decides on the answer, one in-flight
  collection shared by concurrent readers, and an empty collection is not
  cached (a failed collection is not an answer).
- **Every reader of "the office's own sessions" now reads that one
  collection**: the bill (`fetchTokenUsage`), the console's live list
  (`liveSlowParts`), the run reaper (`reapStaleGoalRuns`) and the
  stalled-delegation recovery (`recoverStalledDelegations`). The reaper and the
  recovery read fresh, because they act on what they read.
- **`sessionRows()` / `mapSessions()`** — the mapper no longer caps at 30; the
  cap belongs to the publication (`mapSessions`), not to a lookup by id (the
  reaper's). The 30-session console list is unchanged.
- **`noteSubagents()`** keeps the host window as its input, so the journal
  claims only a spawn the window still carries.

The rows are filtered by the same closure (`officeSessionIds()` with
`accountingRoots()`) before anything is billed or published, so a host that
ignored the `parentID` query could not pull the other office's sessions into
the bill.

### Verified

| check | result |
|---|---|
| `node tools/own_session_tree_test.js` | 16 passed, 0 failed |
| `node tools/live_payload_test.js` | 31 passed, 0 failed |
| `node tools/sop-consistency-check.js` | 307 passed, 0 failed |
| `node tools/agency_rules_test.js` | 99 passed, 0 failed |
| `node tools/agency_transition_test.js` | 73 passed, 0 failed |
| `node tools/project_pipeline_test.js` | 117 passed, 0 failed |
| `node tools/office_paths_test.js` | 43 passed, 0 failed |
| `node tools/metrics_scope_test.js` | 27 passed, 0 failed |

The host form the code uses was checked against the live host before the code
was written: `opencode api session.list --param parentID=<root>` returns
**exactly** the children of that root (5 rows for the office's autopilot root,
every one of them carrying that root as `parentID`), while the unfiltered
window returns 60 rows. Without that, the fix would have been a second
filtering of the same shared window.

`tools/own_session_tree_test.js` is the new harness: an isolated office (own
state directory, port, credential and a stub of the OpenCode CLI that answers
by filename and logs every call) with a delegation that the host window does
**not** carry. It proves the delegation is collected, billed against the root
it descends from, billed to the role that ran it, published in the console's
live list and absent from it, and that the journal claims no spawn it has not
seen.

### The deviation, stated

The bill **rises**: 1,288,383 → 1,753,965 tokens for 2026-12-02, of which
465,582 tokens were the office's own spend that was already paid for and was
never counted. No new spending — a corrected count. The per-role budgets
(4,000,000 tokens/day) are not in reach of that difference.

## Related

- `docs/console-live-scope-2026-12-02.md` — the console's live list scoped to
  the office's own tree (the scope was right; the window it was read from was
  not).
- `docs/agency-decisions.md` §D9.3 — the engine records this office's own
  work.
- `AGENTS.md` — the standing rule: the office observes its own sessions.
