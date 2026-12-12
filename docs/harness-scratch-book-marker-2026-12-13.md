# The harness's scratch book is not the office's live book — 2026-12-13

## The defect

`tools/live_payload_test.js` was red in the office's check inventory sweep of
2026-12-12 and stayed red on 2026-12-13:

```
AC4  the live list shows this office's own sessions
  FAIL  the harness ran to the end :: /tmp/agency-live-payload-scope is the
        office's live state (/tmp/agency-live-payload-scope) — a harness may not
        destroy it

22 passed, 1 failed
```

The harness was refusing to use **its own** scratch directory because the
office's live state list said that directory was the office's live book.

## Root cause

`tools/test-state.js` decides which directories hold the office's live book,
and it answers in two ways: the directories the environment names, and the
directories the **running** `server.js` processes keep. The second answer is
the right one — the running process is the authority on where its book is —
but it counted every `server.js` process whose working directory is this
checkout, and a harness's own office instance is exactly that: this checkout's
`server.js`, started on a free port with a scratch book.

So an office instance a harness started was indistinguishable from the live
service. The harness's child was killed by the service restart that happens at
the start of every tick, before its own cleanup ran, and the instance it left
behind kept pointing at `/tmp/agency-live-payload-scope`. The next run of the
same harness found that dead instance's directory in the live list and refused
to use it — the harness failed against a book nobody was keeping. The
defect had been live since the sweep of 2026-12-12, which recorded the same
harness as red (`22 passed, 1 failed`).

## The fix

The fix is in the layer that owns the rule, `tools/test-state.js`:

1. **The marker lives with the book.** A directory a harness hands out is
   marked `.harness-scratch`. A harness's office instance is recognised by the
   directory it points at, so an instance whose harness is gone is still
   recognised — which is what the leak needed.
2. **A marked directory is not live state.** `runningOfficeStateDirs()` skips
   a running instance whose book carries the marker. The live service's book
   carries no marker, so the office's book stays protected: the rule that a
   harness may not destroy the live state is untouched.
3. **Only scratch space is marked.** The office's live state may live under a
   scratch path — a deployment that points `AGENCY_STATE_DIR` at `/tmp` does
   exactly that — so marking a non-scratch directory as disposable would be
   the wrong claim to make.
4. **A named directory that cannot be emptied falls back.** `isolatedStateEnv()`
   now does what `prepareState()` already did: when the directory it was given
   is the live book, it takes a fresh scratch directory of its own and says so,
   instead of failing the whole run over a path.

## What was verified, and how (reproduce)

```sh
cd /home/opencode/virtual-office
AGENCY_STATE_DIR=/home/opencode/virtual-office/state node tools/live_payload_test.js
AGENCY_STATE_DIR=/home/opencode/virtual-office/state node tools/test_state_test.js
AGENCY_STATE_DIR=/home/opencode/virtual-office/state node tools/office_paths_test.js
AGENCY_STATE_DIR=/home/opencode/virtual-office/state node tools/queue_check.js
node tools/sop-consistency-check.js
```

Real output, 2026-12-13:

| Check | Result |
|---|---|
| `tools/live_payload_test.js` | `31 passed, 0 failed` (exit 0) — was `22 passed, 1 failed` |
| `tools/test_state_test.js` | `10 passed, 0 failed` (exit 0) — the guard for the rule that was changed |
| `tools/office_paths_test.js` | `64 passed, 0 failed` (exit 0) |
| `tools/queue_check.js` | `10 passed, 0 failed` (exit 0) |
| `tools/sop-consistency-check.js` | `323 passed, 0 failed` (exit 0) |

Also run, unchanged, because they were named in the last inventory sweep:
`tools/task_citation_check.js` → `11 passed, 0 failed`; `tools/ui_shift_check.js`
→ exit 0, `shift layer verified`. Of the three red harnesses the sweep of
2026-12-12 recorded, this was the only one still red.

The whole inventory, swept with the fix in the tree:

```sh
cd /home/opencode/virtual-office && AGENCY_STATE_DIR=/home/opencode/virtual-office/state \
  PORT=9012 node office-checks.js
```

```
63 checks, 1917 passed, 0 failed (swept just now, took 251s)
```

No red rows: the harness that was red is green, and nothing else broke on the
way.

## What this does not fix

A harness killed before its cleanup still leaves its office instance running
on this host. The marker makes such an instance harmless — it is no longer
mistaken for the office's live book — but nothing yet stops it from holding a
port and a scratch directory. The office's own sweep is the place for that:
a sweep that reaps the instances the harnesses left behind.
