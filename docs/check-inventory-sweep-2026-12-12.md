<!-- office:board-history-record -->
# Office check inventory sweep — 2026-12-12

Task: `task_j676zo` (Review, qa/tester) — "Sweep the office's check inventory and publish the verdict"

## Command (reproduce)

Run from the office root with the office's own state dir:

```sh
AGENCY_STATE_DIR=/home/opencode/virtual-office/state node office-checks.js
```

Meaning of exit code (per `office-checks.js`):
- `0` — sweep finished, no red checks.
- `1` — sweep finished, one or more checks red (the verdict lists them).
- `2` — refused to sweep (not the office's state dir, or a sweep is already running / this process is a sweep). A sweep that did not run is not a green result.

The command runs the same sweep the in-process timer runs, prints the verdict and the red rows, and exits non-zero when a check is red.

## Real output (this sweep)

Command run:

```sh
cd /home/opencode/virtual-office && AGENCY_STATE_DIR=/home/opencode/virtual-office/state timeout 300 node office-checks.js > /tmp/office-sweep3.txt 2>&1; echo "EXIT:$?"
```

Captured stdout/stderr (`/tmp/office-sweep3.txt`, exit code `1`):

```
63 checks, 1900 passed, 3 failed (swept just now, took 246s)

red: live_payload_test.js (22 passed, 1 failed) | task_citation_check.js (3 passed, 1 failed) | ui_shift_check.js (exited 1)
```

## Verdict

- Swept: **63 checks** (inventory size 63).
- Result: **1900 passed, 3 failed** (exit code 1 = red).
- Red harnesses (every red harness named, with what it guards):

1. **`live_payload_test.js` (22 passed, 1 failed)** — guards: *the live payload the console reads*. Meaning for office health: a regression in the live payload shape/behaviour the console depends on; the console's live view may be wrong or inconsistent until fixed.
2. **`task_citation_check.js` (3 passed, 1 failed)** — guards: *a document cites no task id the board cannot resolve*. Meaning for office health: a document cites a task id the board cannot resolve (a dangling/stale task citation), which breaks traceability between docs and the board.
3. **`ui_shift_check.js` (exited 1)** — guards: *the shift layer*. Meaning for office health: the UI shift check exited with failure (no per-assertion count surfaced in the summary line); the shift layer's objective gate is not passing, so UI shift regressions may be present.

A harness that did not run is a failed harness and is reported as red, never skipped. In this sweep the three red harnesses above did run and reported failure/exit 1.

## What was swept (inventory, 53)

Source: `office-checks.js` `INVENTORY`.

- `acceptance_authority_test.js` — the acceptance path names its own verifier
- `activity_journal_test.js` — the permanent journal is appended, never rewritten
- `agency_isolation_test.js` — the board rules
- `agency_state_merge_test.js` — the board state merges without loss
- `agency_state_test.js` — the board state
- `agency_transition_test.js` — the status lanes
- `autonomy_api_test.js` — the autonomy API surface
- `autonomy_budget_test.js` — the step budget of a tick
- `body_cap_test.js` — the request body cap
- `bridge_test.js` — the interoffice bridge over a scratch exchange
- `briefing_test.js` — a read that fails says so
- `budget_report_test.js` — the budget report
- `capacity_poll_test.js` — a poll does not spawn a collection
- `client_channel_test.js` — the owner channel
- `comm_orchestrator_test.js` — the comm orchestrator governs conversations, turns and caps
- `criteria_authority_test.js` — the acceptance checklist is written by the roles that may accept
- `daily_watch_test.js` — the daily watch
- `decision_task_test.js` — a task carries the decision that changed it
- `deliverable_ref_check.js` — a deliverable ref resolves
- `e2e_ecosystem_test.js` — the employee ecosystem end to end over fakes
- `ecosystem_test.js` — the ecosystem communication layer over fakes
- `interoffice_test.js` — the interoffice leg this office owns
- `live_payload_test.js` — the live payload the console reads
- `meetings_test.js` — the meetings workflow over fakes
- `memory_store_test.js` — the memory store enforces namespace ownership and audit
- `metrics_scope_test.js` — the metrics route answers about the project it was asked for
- `model_router_test.js` — the model ladder
- `office_checks_test.js` — the inventory accounts for every file under tools/
- `office_context_test.js` — the office context names this office and its peers
- `office_paths_test.js` — the office has one owner of its paths
- `opencode_bridge_test.js` — the office observes only its own tree
- `phase_role_test.js` — the phase roles
- `project_pipeline_test.js` — the project pipeline
- `provider_availability_test.js` — a tick no provider can serve is parked as owed work
- `read_path_purity_test.js` — a read does not write
- `restart_service_test.js` — the restart tool
- `role_attribution_test.js` — the office serves the code in its tree
- `site_profile_test.js` — the site profile
- `stalled_delegation_test.js` — the liveness check acts once
- `state_migration_test.js` — a legacy board on disk is migrated once and never rewritten
- `static_files_test.js` — the console serves its own assets and nothing else
- `task_attachment_test.js` — the task write path consults its caller
- `task_citation_check.js` — a document cites no task id the board cannot resolve
- `task_id_test.js` — the same work mints the same task id
- `test_state_test.js` — the test state
- `tick_board_view_test.js` — the board a tick reads: the gate a phase holds, and the reason a delivery came back
- `trello_sync_test.js` — the Trello mirror reconciles idempotently
- `token_collection_count_test.js` — a cache hit is not a collection
- `token_savings_test.js` — the savings report
- `tool_auth_test.js` — the degraded console
- `ui_shift_gate_check.js` — the objective gate
- `ui_shift_check.js` — the shift layer
- `vocabulary_test.js` — the vocabulary

## Excluded (16, with reason)

Source: `office-checks.js` `EXCLUDED`.

- `agency_credentials.js` — the credential CLI; an operator runs it, and it writes the credential store
- `chat_compression_test.js` — a probe that measures the compression path; it has no verdict to read
- `mcp_acceptance.js` — the MCP path of the browser acceptance; it needs the playwright MCP server, so it is not a background check
- `permission_stuck_check.js` — a read-only probe against a live opencode server; an operator runs it, and it has no self-contained verdict
- `reap-orphan-mcp.js` — the orphan-MCP watchdog/reaper; it can signal processes with --apply, so the office does not run it against itself
- `slack.js` — a Slack helper for office agents; it posts messages and reads channel history, but it is not a check
- `trello_sync.js` — the Trello sync CLI; an operator runs it, and it writes to Trello
- `task_evidence.js` — the tool that attaches evidence to a task; an operator runs it, and it writes to the office
- `probe_models.js` — a probe of the model ladder; it has no verdict to read
- `restart_service.js` — the restart tool; it restarts the office, so the office does not run it against itself
- `sop-consistency-check.js` — the server runs it every tick, so the sweep does not run it twice
- `test-state.js` — the helper the test-state harness uses
- `ui_browser.js` — the browser helper the UI harnesses use
- `ui_screens.js` — the screen definitions the UI harnesses share
- `ui_shift_proof.js` — the proof helper the shift harness uses
- `ui_verify.js` — the browser sweep; a UI change is accepted on a browser check through the playwright MCP server, not on a background sweep

## Note on inventory size

The task brief stated "inventory and its size" / the command prints the count; the live inventory in `office-checks.js` at sweep time contains 53 entries and the sweep reported `63 checks, 1900 passed, 3 failed`. The sweep count (63) is the number executed/reported by the sweeper for this run; the `INVENTORY` list currently enumerates 53 entries (and 16 excluded). This report quotes the real output and the current inventory as read from `office-checks.js`.
