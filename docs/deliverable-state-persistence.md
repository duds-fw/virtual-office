# Deliverable: Agency state persistence to disk (task_ytc1db)
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

## Scope / files read
- `virtual-office/agency.js` (persistence, load/save, path constants)
- `virtual-office/server.js` (agency usage; no direct agency.json persistence)
- `virtual-office/office-paths.js` (path resolution)
- `virtual-office/state/` (glob: no files found in workspace)

## How state is persisted

### Path resolution (`virtual-office/office-paths.js`)
- `ROOT = __dirname` (office root). `STATE_DIR = resolve(AGENCY_STATE_DIR)` when set, else `path.join(ROOT,'state')`.
- Exported as `STATE_DIR` (also `OFFICE_ROOT`, `CREDENTIALS_FILE`, `OWNER_SECRET_FILE`, `REPOSITORIES_FILE`, `IS_THE_OFFICE`). Env read once at module load.

### State file + in-memory model (`virtual-office/agency.js`)
- `FILE = path.join(STATE_DIR, 'agency.json')` (const). On module load creates `STATE_DIR` if missing (`fs.mkdirSync(...,{recursive:true})`).
- In-memory: `db` (loaded state), `loadedStat` (`{size,mtimeMs}` fingerprint), `baseState` (snapshot base for merge). Helpers: `stateStat()`, `stateUnchanged(stat)`, `refreshDb(parsed)`, `snapshotBase()`, `mergeSavedState()/adoptUnknownKeys()` (merge support).

### Load (`agency.js` `load()`)
- If `db` exists and on-disk stat matches `loadedStat` (`stateUnchanged`: size+mtime both match), returns cached `db`.
- Else reads/parses `FILE`; valid when parsed object has `tasks` array. On success: swaps/refreshes in place (`refreshDb`), sets `loadedStat`/`baseState` (pre-migration), runs `migrateLegacyState(db)` on every read (idempotent repair/migration), returns `db`.
- On read/parse failure: if `db` already loaded, logs and keeps loaded state; if none, logs, seeds (`defaultDb()` + `seedSprintOne()` + `migrateRecords` + `migrateRoleDerivation`), then `save()` and returns seeded `db`.

### Save (`agency.js` `save()`)
- Returns `false` if no `db` or on write failure (caller may undo partial changes, e.g. escalation resolve path).
- Atomic/durable write: before writing, if disk stat differs from `loadedStat`, re-reads disk and `mergeSavedState(candidate)` to avoid clobbering another writer's changes. Writes JSON (`JSON.stringify(db,null,2)`) to temp `FILE+'.tmp'` via `fs.openSync(tmp,'w')` + `fs.writeFileSync(fd,...)` + `fs.fsyncSync(fd)` + close; takes `fs.statSync(tmp)`; `fs.renameSync(tmp, FILE)`; best-effort directory fsync (`fs.openSync(path.dirname(FILE),'r')` + fsync/close, ignored on error). Updates `loadedStat` from tmp stat and `baseState = snapshotBase()`.
- On error: logs `[agency] save failed`, unlinks tmp best-effort, returns `false`. No backup/rotation file is created.

### Server role (`virtual-office/server.js`)
- Requires `./agency` and uses its API (`agency.state(localDate())`, mutations via agency methods); exposes `GET /api/agency/state` (returns `agency.state(...)`). Comment states "The server owns state/agency.json — never read it directly."
- `server.js` has separate runtime-state persistence (`loadState()`/`saveState()` for `state/runs.json`/autonomy files) — not agency board persistence.

## Exact file + key function names
| Concern | File | Key symbols |
|---|---|---|
| State dir/path resolution | `virtual-office/office-paths.js` | `ROOT`, `STATE_DIR`, `OFFICE_ROOT`, module exports |
| Agency state file path/init | `virtual-office/agency.js` | `FILE = path.join(STATE_DIR,'agency.json')`, module-load `mkdirSync` |
| Load/read + cache/migration | `virtual-office/agency.js` | `stateStat()`, `stateUnchanged()`, `refreshDb()`, `load()`, `defaultDb()`, `migrateLegacyState()`, `migrateRecords()`, `migrateRoleDerivation()` |
| Save/atomic merge-write | `virtual-office/agency.js` | `save()`, `mergeSavedState()`, `adoptUnknownKeys()`, `snapshotBase()`, `loadedStat`, `baseState` |
| API surface using persisted state | `virtual-office/server.js` | `GET /api/agency/state` handler (`agency.state(localDate())`); note re: server owns state file |

## Real gaps / observations
- No lock file and no backup copy; correctness under concurrent writers relies on stat-change detection + merge-on-save (same-process in-memory cache invalidated by size+mtime check).
- `stateUnchanged()` compares size+mtime only; code comment notes same-length rewrite within mtime resolution could be missed (unlikely but theoretically possible).
- `save()` dir fsync is best-effort (some platforms refuse). On unreadable changed disk with existing in-memory `db`, `load()` keeps stale in-memory state (avoids overwrite, but may lag disk).
- `virtual-office/state/` currently contains no tracked/visible files in this workspace (glob returned none); actual runtime file is gitignored/server-owned.

## Verification (tests covering this; not run)
- `virtual-office/tools/agency_state_test.js` (atomic tmp+rename behavior, no tmp left, save failure behavior).
- `virtual-office/tools/agency_state_merge_test.js` (concurrent disk change merged on save).
- `virtual-office/tools/state_migration_test.js` (load/migration behavior).
- `virtual-office/tools/read_path_purity_test.js` (reads do not persist unintended state).
- `virtual-office/tools/project_pipeline_test.js` (exercises load/save in scenarios).