# Persist Agency State to Disk

<!-- office:board-history-record -->

**Task:** task_ytc1db (Development, DE)  
**Sprint:** Sprint 1 — Agency Foundation

## Implementation (existing in codebase)

- `agency.js` persists board state to `state/agency.json` (atomic write: temp file + rename) under the office root.
- Server loads/saves through agency module; state is server-owned in memory and flushed to disk.
- `server.js` also persists runs/projects/usage/autopilot session to disk.

## Verification

- `node tools/agency_rules_test.js` → 146 passed, 0 failed
- `node tools/agency_transition_test.js` → 99 passed, 0 failed
- `node tools/project_pipeline_test.js` → 119 passed, 0 failed

Evidence: agency.js FILE=`state/agency.json`, atomic write path present; persistence exercised by runtime/tests.
