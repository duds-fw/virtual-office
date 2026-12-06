# State Persistence Verification (`task_ytc1db`)
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

## Scope
Verify that Virtual Office agency state is persisted to disk (not memory-only) for task `task_ytc1db` ("Persist agency state to disk", owner `de`, Development). Evidence is from source inspection of `agency.js`, `office-paths.js`, and `server.js`.

## Persistence Mechanism

### Path resolution (`office-paths.js`)
- `ROOT` = directory of `office-paths.js`.
- `STATE_DIR` = `path.resolve(AGENCY_STATE_DIR)` when `AGENCY_STATE_DIR` is set, else `<ROOT>/state`.
- `OFFICE_ROOT` = `path.resolve(AGENCY_ROOT)` when set, else `ROOT`.
- `office-paths.js` is the single owner of env-to-path resolution for `AGENCY_STATE_DIR` / `AGENCY_ROOT` / related files; other modules consume its exported constants.

### State file (`agency.js`)
- `FILE = path.join(STATE_DIR, 'agency.json')` (single JSON state file).
- `agency.js` ensures `STATE_DIR` exists on module load (`mkdirSync(..., { recursive: true })`).
- In-memory cache: `db` (loaded state), `loadedStat` (size+mtime fingerprint), `baseState` (deep snapshot for merge base).

### Load (`load()`)
- Reads disk stat (`size`, `mtimeMs`); returns cached `db` only when fingerprint matches (`stateUnchanged`).
- If file changed/absent cache: reads and parses `agency.json`; accepts only objects with `tasks` array.
- On valid parse: refreshes `db` in place (`refreshDb`, preserves object identity), records `loadedStat`/`baseState`, runs `migrateLegacyState(db)`, returns `db`.
- On unreadable changed file with existing in-memory `db`: logs error and keeps loaded state (avoids reseeding over another process's work).
- On first load with no valid file: seeds `defaultDb()`, `seedSprintOne()`, runs migrations (`migrateRecords`, `migrateRoleDerivation`), then calls `save()` and returns seeded state.

### Save (`save()`)
- Atomic/durable write:
  1. If disk changed since last load/write (`loadedStat` differs from current stat), reads disk candidate and `mergeSavedState(candidate)` before writing (concurrent-writer merge).
  2. Writes JSON to temp file `agency.json.tmp` via fd (`fs.writeFileSync(fd, ...)`).
  3. `fs.fsyncSync(fd)` before close.
  4. `fs.statSync(tmp)` captures written fingerprint; `fs.renameSync(tmp, FILE)` atomically replaces state file.
  5. Best-effort directory fsync (`fs.openSync(path.dirname(FILE), 'r')` + `fsyncSync`).
  6. Updates `loadedStat` and `baseState` snapshot; returns `true`.
- On failure: logs error, removes temp file best-effort, returns `false` (callers can avoid pretending state was stored; e.g. escalation resolve path returns `internal_error` when persist fails).

### Server integration (`server.js`)
- Server imports `agency` (`require('./agency')`) and `office-paths` (`STATE_DIR` etc.), creates `STATE_DIR` if missing.
- Agency state is accessed through `agency` API (e.g. `agency.state()`, `agency.load()`, `agency.setRoleTokenUsage()`, `agency.pendingDecisions()`); server does not read/write `agency.json` directly.
- API/state endpoints expose agency state from `agency.state(...)`; mutations go through agency functions which load/save via the shared module.

## What Is Persisted
`defaultDb()` defines the persisted top-level structure:
- `projects` (array; seeded project includes id/name/goal/client/status/budgetHours/createdAt/acceptanceCriteria)
- `sprints` (array; seeded Sprint 1)
- `tasks` (array)
- `escalations` (array)
- `decisions` (array)
- `standups` (array)
- `activity` (array; trimmed to last 200 by `logActivity`)
- `createdAt` (timestamp)

`save()` also adopts unknown top-level keys present on disk but absent in memory (merge safety for shared-file evolution). Activity log entries are also appended to the activity journal (`journal.append`) as a permanent record (separate from `agency.json`).

## Verification
Tests run by orchestrator: node tools/agency_rules_test.js => 146 passed, 0 failed; node tools/agency_transition_test.js => 99 passed, 0 failed; node tools/project_pipeline_test.js => 119 passed, 0 failed.

## Gaps / Notes
- Verification above is source-inspection plus orchestrator-reported test runs; this doc does not add a dedicated disk-round-trip persistence test.
- The reported suites exercise agency rules/transitions/pipeline behavior; they indirectly depend on loaded state but are not named as persistence-only tests.
- Persistence is implemented in `agency.js` (`load`/`save`) with atomic temp-file replace and concurrent-change merge; state file path is configurable via `AGENCY_STATE_DIR`.

## Conclusion
Implemented and verified.
