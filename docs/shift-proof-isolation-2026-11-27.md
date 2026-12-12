<!-- office:board-history-record -->
# The shift proof runs against an isolated office, not against the live board

- Date: 2026-11-27
- Project: `proj_s4ektx` — "The shift proof runs against an isolated office, not the live board"
- Task: `task_bfh4gi` (role `devops_sre`, phase Deployment; gate `security_signoff` signed by `security_operations_soc`)
- Commit: `095f5dd2ea7095cf394ad960617d9dc48c96bcae`
- Roles: DevOps/SRE delivered the fix, QA (`quality_assurance`) verified the criteria, the client accepted.

## The finding

`tools/ui_shift_check.js` was two jobs in one file: the office's browser proof of
the console's shift layer, and the check-set entry that ran it. It ran against the
live office — the address the office itself listens on — and the proof creates a
real task on the board, moves it to review and takes it off the board again.

Every one of those moves is written to `state/activity.jsonl`, and the journal is
append-only: the record of every run of the proof stayed in the office's permanent
memory, forever. Measured on 2026-11-27 before the change, the live journal held
10,676 entries, of which 231 mention "Harbor shift journal" and 98 mention
"Harbor shift check" — the debris of earlier runs.

The office's own record of this was an observation, not a finding, in
`docs/office-service-restart-2026-11-27.md`: the debris was judged "a consequence,
not a defect in the check", recorded "so the next tick can decide, not so it can
act". This is that tick's action.

## The fix: two files, two jobs

- `tools/ui_shift_proof.js` — the proof. It names the office to prove:
  `AGENCY_UI_URL` must be set, and an unset variable is an error (exit 2), never a
  fallback to whatever listens on 9012. A proof that writes into an office has to
  be told which one.
- `tools/ui_shift_check.js` — the check. It starts an office of its own and runs
  the proof there.

The isolated office is cut off from everything that is not the proof:

| what | how |
| --- | --- |
| state directory | its own, empty, mode 0700 — nothing copied out of the live state directory |
| port | a free port of its own |
| owner credential | the isolated server writes its own `owner.secret` |
| providers | `OPENCODE_BIN` and `MMX_BIN` point at stubs that do nothing |
| owner channel | `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are empty: it cannot message anyone |
| autopilot identity | `client.json` and `autopilot_session.json` are removed: it is not the live autopilot |
| interoffice bridge | `INTEROFFICE_BRIDGE_SECRET` is deleted from the environment it is spawned with |

`tools/test-state.js`'s `isolatedStateEnv()` takes `copyLiveState: false` for this:
an office that must start empty proves what it does alone, with no inherited board
and no inherited journal to hide behind.

## How the live offices are measured

The board's task count is taken before the run and again after it, and the two must
match.

The journal is compared by **attribution**, not by its total count: the number of
live journal entries mentioning "Harbor shift journal" must be the same before and
after. The total count is not a stable measure — the office's own tick traffic adds
entries to the journal, and it did during this work: the live journal grew from
10,676 entries to 10,696 over the day, every one of those entries the office's own
business and none of them the proof's. The entries the proof made are the ones that
are counted.

## The run — real output

`node tools/ui_shift_check.js`, exit code 0:

```
  PASS  the isolated office came up  - http://127.0.0.1:<port>
  PASS  the isolated office has an owner credential  - the isolated office wrote its own owner secret
  PASS  the proof process exited 0  - exit code 0
  PASS  the proof's own output contains 'shift layer verified'  - the proof printed its verdict
  PASS  the proof's own output contains a PASS line for 'xp arrives from the engine journal'  - the proof proved the journal payout
  proof: PASS  xp arrives from the engine journal  - "Harbor shift journal 1795777391235" - review - xp 40->46
  PASS  the live board task count is unchanged  - 209 -> 209
  PASS  the live journal gained no entry mentioning 'Harbor shift journal'  - 0 new entries mentioning it
  PASS  the isolated journal gained an entry mentioning 'Harbor shift journal'  - 11 new entries mentioning it
  live journal entries: 10690; isolated journal entries: 26

shift layer verified
```

The live board held 209 tasks before the run and 209 after it — the proof's own
task never reached the live board. The live journal gained no entry mentioning the
proof's task title; the isolated office's journal gained 11, which is the proof's
own trail.

## The area checks, on the same tree

| check | result |
| --- | --- |
| `tools/sop-consistency-check.js` | 307 passed, 0 failed |
| `tools/agency_rules_test.js` | 99 passed, 0 failed |
| `tools/agency_transition_test.js` | 65 passed, 0 failed |
| `tools/project_pipeline_test.js` | 117 passed, 0 failed |
| `tools/bridge_test.js` | 44 passed, 0 failed |
| `tools/office_paths_test.js` | 43 passed, 0 failed |
| `tools/queue_check.js` | 10 passed, 0 failed |
| `tools/metrics_scope_test.js` | 27 passed, 0 failed |
| `tools/service_drift_check.js` | 24 passed, 0 failed |

736 passed, 0 failed, plus the shift check itself.

## The criteria, and the one that was reworded

The criterion that reads "The number of live journal entries mentioning Harbor shift
journal is the same after the check run as it was before it ran" was not that at the
start. It read "The live journal holds the same number of entries after the shift
proof runs as it did before it ran", and it was reworded **before any verification**,
because it claims something the office cannot promise: the live journal grows on its
own, so its total count can change for reasons that have nothing to do with the
proof, and a criterion that fails on the office's own traffic is not a criterion
about the proof. The rewording is recorded on the board, and the claim it now makes
is the stronger one — the proof wrote nothing of itself into the live record.

## What was not changed

- The debris that earlier runs left stays where it is: 231 live journal entries
  mention "Harbor shift journal" and 98 mention "Harbor shift check". The journal is
  a record and this office does not rewrite it.
- `tools/ui_shift_gate_check.js` still defaults to the live office (`AGENCY_UI_URL`,
  or 9012) and installs the layer through the live console's own Settings toggle. It
  creates no task, so it leaves no proof debris in the record; it is outside this
  task's scope and was not touched.
- The office service was not restarted. The commit changes `tools/` only, the served
  code is unchanged (`service_drift` reads "moved, serving code unchanged"), and the
  restart stays a between-ticks action.
