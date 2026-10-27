# Agency State Persistence — Design and Verification

Owner: Database Engineer · Task: `task_dv1hpc` (agency data model §1; `agency.js` persistence block).  
Scope: design and verification only. No production code was changed for this document.

## 1. Scope and authority

The office has no SQL database and zero runtime dependencies. Its primary store is one
JSON document, `state/agency.json`, written by `agency.js`; `server.js` owns the
surrounding files (`runs.json`, `projects.json`, `usage.json`, credentials). This document
covers only `state/agency.json`.

Two standing rules govern it:

- `state/` is gitignored and server-owned. Never read or edit it while the server is
  running; never commit it. (`AGENTS.md` §D6; `.gitignore` already excludes `state/`.)
- A persistence change that drops or rewrites a field is client-visible. It is proposed,
  rolled back to a backup, and never silently downgrades an unknown value. The database
  engineer's own rule (never lose a value you do not understand) takes precedence over
  compactness.

`docs/agency-decisions.md` deliberately defers `schemaVersion` and the migration policy
to this task. `docs/agency-requirements.md` §3 requires atomic writes, non-destructive
load, `schemaVersion` + migration policy, and a local-date standup.

## 2. Persistence envelope

One JSON document with these top-level fields. (The full per-entity field tables live in
`docs/agency-data-model.md` §2; only storage-relevant shape is repeated here.)

| field | type | default (new record) | if absent in an old record |
|---|---|---|---|
| `schemaVersion` | number | `CURRENT_SCHEMA_VERSION` (today `1`) | treated as `0`; migration runner walks up to current |
| `projects` | array of Project | `[]` | if missing or not an array, coerced to `[]` |
| `sprints` | array of Sprint | `[]` | coerced to `[]` |
| `tasks` | array of Task | `[]` | **coerced to `[]`; never causes reseed** |
| `escalations` | array of Escalation | `[]` | coerced to `[]` |
| `decisions` | array of Decision | `[]` | coerced to `[]` (present in `defaultDb`, surfaced by the in-memory `decisions` cache) |
| `standups` | array of Standup | `[]` | coerced to `[]` |
| `activity` | array of Activity | `[]` | coerced to `[]` |
| `createdAt` | ms (epoch) | `Date.now()` at seed time only | preserved; if absent, set to `0` (not invented retroactively) |

Notes on the envelope:

- `tasks` is the load-bearing collection. `load()` in `agency.js` currently checks
  `Array.isArray(parsed.tasks)` before accepting a file, and on any other shape reseeds
  and overwrites it. That is the total-data-loss hazard named in `agency-data-model.md` §1
  and is the defect this design closes. The new rule is: a present file is never replaced
  because of a typing mistake in one field.
- `schemaVersion` does not exist yet. It is the migration anchor proposed here.
- `activity` is capped at 200 entries, `escalations` at 100, `standups` at 60. Trimming
  happens at write time, not on load, so an oversized legacy file is not silently
  truncated during migration without a note.

## 3. Storage location and atomic write

- **Path:** `STATE_DIR = process.env.AGENCY_STATE_DIR || path.join(__dirname, 'state')`,
  then `FILE = path.join(STATE_DIR, 'agency.json')`. The directory is created
  `recursive`ly at module load (mode `0o700` in `server.js`).
- **Atomic write (current, keep):** `save()` writes `JSON.stringify(db, null, 2)` to
  `FILE + '.tmp'` in the *same* directory and then `fs.renameSync(tmp, FILE)`. A rename
  on the same filesystem is atomic, so a reader sees either the complete old or the
  complete new document, never a half-written one. The `.tmp` sibling (not `/tmp`) is
  required for rename atomicity.
- **Hardening (proposed):** call `fs.fsyncSync(fd)` on the temp file before the rename.
  Cost is one extra syscall per save; saves happen per mutation (single writer, small
  file), so the cost is negligible and it removes the "kernel page still dirty" window.
- **Return value:** `save()` returns `false` on failure. Mutating callers already use
  this to undo in-memory changes on failure (see `resolveEscalation`), so the contract
  must stay boolean, not throw.
- **Gitignore:** `state/` is already excluded. Adding a per-file entry is not needed
  and would only mask the broader rule.
- **Journal separation:** `activity-journal.js` is append-only and on-disk, separate from
  `agency.json`. A state rewrite never touches the journal, which is why it is the
  durable audit trail (D9.3).

## 4. Load and migration

### 4.1 Non-destructive load

The replacement for the current `load()` shape test:

1. If `STATE_DIR`/`FILE` does not exist, seed `defaultDb()`, run `seedSprintOne()`,
   `save()`, return. (This is the only path that is allowed to create the file.)
2. If the file exists but cannot be parsed, **do not overwrite it.** Rename it to
   `agency.json.corrupt.<timestamp>` for forensics, seed defaults into memory, and log
   the error. The defaults are then subject to ordinary mutation/save; the original is
   preserved on disk under the quarantine name.
3. If it parses but is not an object (or is an array primitive at the root), quarantine
   the same way and seed defaults.
4. If it parses as an object, accept it and migrate:
   - For each collection field, if it is absent or not an array, coerce to `[]` and
     record a migration note (`tasks was number -> []`). The sibling collections are
     never discarded because of one bad field.
   - If `schemaVersion` is absent, set to `0` and let the runner upgrade.
5. Run `migrateLegacyState(d)` (project + task model).
6. If any migration note was produced, log a summary and `save()` once. A clean load
   of an already-current file calls `save()` zero times.

### 4.2 Migration runner

- `CURRENT_SCHEMA_VERSION` lives in `agency.js` next to the state code, alongside the
  existing `pipeline.migrateProject` / `pipeline.migrateTask`.
- `migrate(d, fromVersion)` dispatches `m_0_1`, `m_1_2`, … in order. Each step is a
  pure function on `d` returning `{ changed, notes }`, matching the existing
  `migrateProject`/`migrateTask` contract.
- Every step is idempotent: running twice yields the same result and no new notes.
- After the last step, set `d.schemaVersion = CURRENT_SCHEMA_VERSION` and bump
  `d.migratedAt` only when `changed` is true.
- The runner runs on read, before `db` is returned, so all callers see the migrated
  model. `db` is cached, so it runs once per process.

### 4.3 Never lose an unknown value

- `pipeline.migrateProject` currently rewrites an unknown project status to
  `registered`. That is a silent downgrade and violates the office rule. The migration
  must instead preserve the original value under a `_legacy` bag and then canonicalise:
  unknown status → `registered`, with
  `project._legacy = { ...project._legacy, status: <original> }` and a note
  `unknown status "<value>" preserved in _legacy, canonicalised to registered`.
  Downstream code that needs the original (debugging, an export) reads `_legacy`.
- `migrateTask` must do the same for an unknown task status (canonicalise to `backlog`).
- Any field the migration does not recognise is kept as-is by default; JSON parse
  already preserves unknown keys. Only canonicalise fields whose values are consumed
  by invariants.
- `migrateLegacyState` returns its notes instead of only logging them, so the HTTP
  layer and tests can surface them. Keep the existing 20-line log truncation.

### 4.4 Standup local date

- `computeStandup` already derives `localDay` from `new Date()` local components
  (`YYYY-MM-DD`). The earlier UTC-rollover defect (`toISOString().slice(0,10)`) is not
  present in the current `agency.js` and must not be reintroduced by any later edit.
- `localDate()` in `server.js` is the shared helper the rest of the office uses; a
  persistence change should route through it rather than re-deriving the string, so
  the definition of "today" stays in one place.
- Legacy standup records carrying a UTC date stay as stored history. They are not
  rewritten by migration; a one-off note that they may be off by a day is sufficient.
  Rewriting historical standup dates would be a silent, unauthorised value change.

### 4.5 Surface for callers

- `migrateLegacyState` should return `{ changed, notes }` in addition to logging,
  so the HTTP layer can include `migrationNotes` in the `POST /api/agency/state`
  rebuild path and tests can assert on them.

## 5. Concurrency and versioning

- **Single writer.** `agency.js` keeps one in-memory `db` and all I/O is synchronous
  inside a single Node process. Mutations serialise on the event loop; there is no
  lock file and none is needed while the office stays one process.
- **Ticks.** Autonomy ticks and the server's periodic refresh call the same agency
  functions; because they are synchronous they compose without interleaving. The one
  hazard is a tick that reads `agency.state()` (pure after the F-17 fix) while a
  mutation is in progress: since each mutation is synchronous and complete before the
  event loop yields, a read never observes a half-mutation.
- **Reads do not write.** `state()`, `metrics()`, `currentStandup()` derive in memory
  only. `deriveEscalationLevels()` runs in memory on read; persistence happens only in
  `refreshEscalationLevels()` and other explicit write paths.
- **Cross-process sharing is not supported.** Pointing two processes at the same
  `AGENCY_STATE_DIR` races on the temp file and on the in-memory cache. Do not do it.
  If clustering is ever required, add a `stateVersion` counter (integer, incremented
  on every successful `save()`) and an optimistic-concurrency check at write time,
  documented here first. It is not added now because the office is one process.
- **External edits.** Editing `state/agency.json` while the server runs is lost on
  the next `save()` because the server's in-memory copy wins. This is by design and
  is the reason Rule 2 (go through the API) exists.

## 6. Backup, restore, and rollback

- **Before any migration, deploy, or manual intervention:** copy the file with a
  timestamp, e.g. `state/agency.json.bak-<YYYYMMDDTHHMMSS>`. Include the sibling
  files only if the restore scenario needs them; `agency.json` is self-contained.
- **Restore procedure:** stop the server (so the in-memory copy cannot overwrite the
  restored file), replace `state/agency.json` with the backup, start the server.
  Restoring while running has no effect and loses the restoration on the next save.
- **Code rollback vs data rollback are separate.** `git revert` restores code but does
  not restore data, and old code meeting a newer `schemaVersion` must not overwrite
  the file. Proposed behaviour: if `schemaVersion > CURRENT_SCHEMA_VERSION`, log a
  warning, load in memory, and refuse to persist (save becomes a no-op returning
  `false`) so the newer data is preserved. The owner then chooses a code rollback or a
  data restore.
- **Quarantined corrupt files** (`agency.json.corrupt.*`) are never auto-deleted by
  the office. The operator inspects and removes them after a successful restore.
- **No destructive change without authorisation.** Adding a field is additive.
  Renaming, dropping, or re-typing a field needs an owner decision, a named migration
  step with its inverse, and a backup.

## 7. Tests and verification

Run everything with `node --test` and isolated state so live office data is never
touched:

```
AGENCY_STATE_DIR=/tmp/agency-persist-test node tools/read_path_purity_test.js
AGENCY_STATE_DIR=/tmp/agency-persist-test node --test tools/*_test.js
```

Already green and in scope:

- `tools/read_path_purity_test.js` — reads write nothing; derived escalation levels are
  in-memory only; `standup()` is idempotent per day.
- `tools/agency_isolation_test.js`, `tools/agency_transition_test.js`,
  `tools/project_pipeline_test.js` — invariants and migration of project/task records.
- `tools/sop-consistency-check.js` — 262 checks across roster, phase eligibility,
  status vocabulary, gate ids/approvers, escalation levels, capacity, token budget, and
  invariants.

Persistence-specific acceptance checks to add when the code lands:

1. **Non-destructive load on malformed input:** seed a file with `{ "tasks": 42 }`
   plus a project entry; reload; assert the project survives, `tasks === []`, and no
   file was moved aside.
2. **Corrupt parse:** write `{ not json` to the file; reload; assert the file is now
   `agency.json.corrupt.*`, the process serves defaults, and no exception escapes.
3. **Idempotent migration:** load twice against the same file; assert byte-identical
   output after the first load.
4. **Unknown status preserved:** inject `{ status: 'frobulated' }` on a project; run
   `migrateProject`; assert `status === 'registered'`, `_legacy.status === 'frobulated'`,
   and a note containing `frobulated` is returned.
5. **Tasks-not-array does not reseed:** regression for the exact hazard in §2.
6. **Local standup date:** `agency.currentStandup().date` equals the host's local
   `YYYY-MM-DD` at the test's clock.
7. **Atomic-write smoke:** `save()` returns `true`; after a successful save there is
   no `agency.json.tmp` left behind.
8. **Backup/restore smoke (manual):** copy, mutate, restore per §6; assert the
   mutated change is gone and the backup is byte-identical to the original.
9. **Read-path parity:** `GET /api/agency/state` remains byte-stable on repeated
   calls for the persisted file; no standup row is created by a GET
   (`agency-data-model.md` §4 already records this as F-17).

Report the actual command output (pass/fail counts) with the change, including any
check that could not be run.

## 8. Definition of done

- `state/agency.json` carries `schemaVersion`; `defaultDb()` seeds it.
- `load()` never reseeds or replaces a present file because of a typing mistake:
  missing or non-array collections coerce to `[]` individually.
- An unparseable or non-object root quarantines the original as
  `agency.json.corrupt.<timestamp>` and seeds defaults without losing the original.
- The migration runner is ordered, idempotent, and runs on read; `migrateLegacyState`
  returns its notes.
- No migration step silently downgrades an unrecognized status or other consumed
  value; originals are preserved under `_legacy` and surfaced in notes.
- Standup and date-stamped records use the local date via the shared `localDate()`.
- `save()` stays atomic (tmp + rename, same directory) and returns a boolean.
- `state/` remains gitignored and `agency.json` contains no secret material
  (credentials stay in `state/client.json` / env).
- `state` is never written by a read path; `read_path_purity_test.js` remains green.
- Tests in §7 pass in an isolated `AGENCY_STATE_DIR`; actual output is recorded.
- Backups and the restore procedure in §6 are documented and exercised at least once
  per release.

This document is the persistence contract for Sprint 2's Development phase. Code
changes that implement it are a separate, authorised change.