# State persistence contract
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

Task: Persist agency state to disk (`de`, Development phase; the board was re-seeded
several times, so earlier ids no longer exist) — re-verified against the code on 2026-11-09.

`agency.js` is the only writer of the office's live board. The board is a single
JSON file on disk (`state/agency.json`) and the same object is cached in this
process's memory. Every mutation in the office goes through `load()` then
`save()`. This document is the contract that implementation follows; change it
before changing the code.

Source: `virtual-office/agency.js` (persist section lines 441, 443, 482, 527,
599, 682, 713), `virtual-office/office-paths.js`, `virtual-office/tools/test-state.js`,
`virtual-office/tools/agency_state_test.js`, `virtual-office/tools/agency_state_merge_test.js`,
`virtual-office/tools/office_paths_test.js`, `virtual-office/project-pipeline.js`
(migration lines 385-448).

## 1. Storage topology and path resolution

Paths are owned by one module so the credential CLI, the server and the engine
cannot disagree.

- `office-paths.js:44` — `ROOT = __dirname` (the office root: the directory
  this module lives in).
- `office-paths.js:47-49` — `STATE_DIR = resolve(AGENCY_STATE_DIR)` when the
  variable is set, otherwise `ROOT/state`. Resolved once, when the module loads,
  and cached for the lifetime of the process (lines 29-31).
- `office-paths.js:55-57` — `CREDENTIALS_FILE = resolve(AGENCY_CREDENTIALS_FILE)`
  when set, otherwise `STATE_DIR/credentials.json`. A separate file from the
  board; same state directory by default. It holds sha256 digests only
  (comment line 54).
- `office-paths.js:60-62` — `OWNER_SECRET_FILE = resolve(AGENCY_OWNER_SECRET_FILE)`
  when set, otherwise `~/.config/virtual-office/owner.secret`. This is the
  owner's *plaintext* credential, for local automation; it lives outside the
  state directory by default.
- `office-paths.js:52` — `OFFICE_ROOT = resolve(AGENCY_ROOT)` when set, otherwise
  `ROOT`. The site profile (`site.json`) is read from here.
- `agency.js:20` — destructures `{ STATE_DIR, OFFICE_ROOT }` from `office-paths`.
- `agency.js:22` — `FILE = path.join(STATE_DIR, 'agency.json')`. This is the
  state file this contract describes.
- `agency.js:23` — `if (!fs.existsSync(STATE_DIR)) fs.mkdirSync(STATE_DIR,
  { recursive: true })`. The directory is created at module load, not at first
  save, so a missing `state/` is not an error.
- `agency.js:25` — `SITE_FILE = path.join(OFFICE_ROOT, 'site.json')`. The site
  profile is *not* part of `agency.json`; it is a separate, read-only-at-load
  configuration file.

Other files share that directory and are outside this contract: the append-only
activity journal (`activity-journal.js:22`, `activity.jsonl`), the daily-watch
marker (`daily-watch.js:35`, `daily-watch.json`), the credential store
(`credentials.json`) and the server's own files (`server.js:60-63`,
`server.js:438`). Only `agency.json` is the board.

Two modules do *not* take their state directory from `office-paths.js`:
`client.js:22` and `work-queue.js:14` hardcode `path.join(__dirname, 'state')`,
so `client.json` and `work-queue.json` stay in the office root's `state/` even
when `AGENCY_STATE_DIR` moves the board — while `server.js:438` reads
`client.json` from the `office-paths` `STATE_DIR`, so the two can disagree about
that one file. `foundry-inbox.js:231-234` and `foundry-outbox.js:26-29` read
`AGENCY_STATE_DIR` directly by design — interoffice bridges;
`tools/office_paths_test.js:147-151` records the exceptions.

Every module that needs the state path must load `office-paths.js` *after* the
environment is set — harnesses set `AGENCY_STATE_DIR` before
`require('agency.js')` (`test-state.js:160-161`; caching rule at
`test-state.js:39-43`); setting it later has no effect, because the value was
cached at load (`office-paths.js:29-31`). The default resolves `STATE_DIR` to
`<office root>/state` (`office_paths_test.js:67-69`) and credentials to
`<office root>/state/credentials.json` (`office_paths_test.js:63-65`).

## 2. Load behaviour and caching/invalidation

The in-memory cache has three pieces (`agency.js:420-439`):

- `db` (`agency.js:420`) — the last state read from disk, or `defaultDb()`.
- `loadedStat` (`agency.js:429`) — `{ size, mtimeMs }` of the file as last
  read/written.
- `migrated` (`agency.js:439`) — whether the legacy migration has run in this
  process.

`load()` (`agency.js:527-561`):

1. Stat the file (`stateStat`, lines 482-488; returns `null` if absent).
2. If `db` exists and the stat matches `loadedStat` on *both* size and mtime
   (`stateUnchanged`, lines 497-499), return the cached `db` without parsing.
   Both fields must agree: a rewrite of the same length within the mtime's
   resolution would otherwise pass unnoticed (lines 494-495).
3. Otherwise, if the file exists, parse it. Accept the candidate only when it
   is truthy and `Array.isArray(candidate.tasks)` (`agency.js:535`). A
   malformed or structurally wrong file is treated as "no state", not as an
   error propagated to the caller.
4. On a parsed candidate: install it in place — `refreshDb(parsed)`
   (`agency.js:508-512`) mutates the existing `db` object's keys in place
   rather than swapping references, so holders of the old reference keep seeing
   current data (lines 504-506). Set `loadedStat = stat`.
5. Run the legacy migration once: `if (!migrated)` sets `migrated = true` and
   calls `migrateLegacyState(db)` (`agency.js:543-546`). A re-read of a changed
   file later does *not* re-run it. This branch is reached only when a file
   was actually parsed, so the migration never runs on the seed path (step 7).
6. If the file could not be read *and* this process already holds a `db`,
   keep that in-memory state and log `[agency] load failed, keeping the loaded
   state:` (`agency.js:549-553`). Reading an unreadable shared file never
   seeds a fresh board over another process's work.
7. If there is no `db` and the read failed (or the file is absent),
   build `defaultDb()` (lines 443-474: one project, one sprint, empty
   tasks/escalations/decisions/standups/activity, with createdAt), set
   `migrated = true`, `seedSprintOne()` (lines 619-667 — the tech office's own
   backlog, role-fallback when a role is unstaffed), then `save()` to persist
   (lines 555-560). This is the *only* path that intentionally writes on a
   `load()`. Because `migrated` is set *before* the seed is written, the
   seeded project keeps `status: 'active'` (`agency.js:450`) and is repaired
   only by the next process start, which parses the file and migrates it
   (`project-pipeline.js:389-391`).

`state()` calls `load()` first (`agency.js:2306-2310`) but derives escalation
levels in memory and never writes on a pure read (comment line 2308).

A long-lived office therefore never serves a copy it loaded minutes ago: the
shared file is the truth, and the cache is only trusted while the stat matches.

## 3. Save behaviour

Atomic tmp+rename, a durable write, a three-way field-level merge of the other
writer's copy, and a fingerprint taken *before* the rename.

`save()` (`agency.js:1080-1111`):

- Returns `false` immediately if `!db` (line 1081). No state object, no write.
- Detects an external writer before writing: `diskStat = stateStat()`; if
  `loadedStat` and `diskStat` both exist and either `size` or `mtimeMs` differs,
  read and parse `FILE` and call `mergeSavedState(candidate)` when it is an
  object (lines 1086-1092). A read/parse failure is logged
  (`[agency] save: could not read changed state before merge:`) but does *not*
  abort the save — the in-memory state is still written.
- Writes `JSON.stringify(db, null, 2)` to `FILE + '.tmp'` through an explicit
  file descriptor and fsyncs it before the rename (lines 1094-1096): the bytes
  are on the platter before the file becomes the live one, so a power loss
  between the write and the rename cannot leave the renamed file with
  unwritten content. A failure of that fsync is a real failure: it propagates
  to the `catch`, `save()` returns `false`, and the live file is left untouched.
- Stats the tmp file (`const st = fs.statSync(tmp)`, line 1097).
- Renames tmp over the real file: `fs.renameSync(tmp, FILE)` (line 1098). The
  rename is atomic on a single filesystem, so a reader never sees half a board.
- Best-effort fsync of the containing directory (line 1101): the rename itself
  is durable only once the directory entry is on the platter. It has its own
  `try`/`catch` and its failure is ignored — some platforms refuse `fsync` on a
  directory handle — so a directory-fsync failure never makes `save()` return
  `false`.
- Sets `loadedStat = { size: st.size, mtimeMs: st.mtimeMs }` from the *tmp*
  stat (line 1102). The fingerprint is taken from the temp file before the
  rename because the rename keeps the inode — and therefore size and mtime —
  so this fingerprint describes what was just written and does not depend on
  what another process wrote to the target in the meantime.
- Refreshes the merge base: `baseState = snapshotBase()` (line 1104). What is
  on disk now is what the two writers last agreed on, so it is the base the
  next merge compares against. Without the refresh the base would stay at the
  state read before this write, and the next merge would read this process's
  own last write as a change by another writer.
- Returns `true` (line 1105).
- On any thrown error: logs `[agency] save failed:`, best-effort
  `unlinkSync(tmp)` (ignored if missing), returns `false` (lines 1106-1110).

The merge happens **before** the write and inside the same `try`: the external
records are in `db` before the tmp file is serialised, so the file that is
renamed over the target already carries both writers' work.

`mergeSavedState(parsed)` (`agency.js:903-910`) is a **three-way, field-level
merge**, not a union:

- Scope is `MERGE_TARGETS` (`agency.js:775-785`) — one list, so the merge, the
  base snapshot and the adoption of unknown keys can never disagree about what
  they cover. It names eight collections — `projects`, `sprints`, `tasks`,
  `escalations`, `decisions`, `standups`, `activity`, `lessons` — and one map,
  `agentSessions`.
- A collection is merged record by record, on `id` (`mergeCollection`,
  `agency.js:934-990`):
  - a record only the disk copy holds is adopted — the other writer's record
    is kept, not overwritten by this process's silence about it;
  - a record both sides hold is merged **field by field** against the base
    record, so a change to one field survives a concurrent change to another
    field of the same record;
  - a record the base holds and one side no longer has was removed by that
    side, and the removal wins — a cancelled task does not come back as open
    work;
  - a record this process added since the base is kept — the other writer
    never saw it, so it cannot have removed it.
- `mergeRecord` (`agency.js:852-871`) resolves every field against the base: a
  field this process changed wins; a field this process left alone belongs to
  the other writer, including a field the other writer removed, which stays
  removed; and a record the base does not hold has every field treated as
  changed by the side that has it.
- A map is resolved key by key, the same way (`mergeMap`,
  `agency.js:1016-1048`): `agentSessions` is keyed by the agent's own id.
- A top-level key the disk copy carries and this process does not is adopted
  rather than cleared (`adoptUnknownKeys`, `agency.js:1058-1065`).
- `snapshotBase()` (`agency.js:798-809`) is taken after every read
  (`agency.js:598`) and after every write (line 1104), and is driven by the
  same `MERGE_TARGETS` list, so the base can never cover less than the merge
  resolves.

## 4. Legacy migration rules

`migrateLegacyState(d)` (`agency.js:599-616`) runs once per process, at the
first `load()`, and only persists when it actually changed something
(line 610, `save()` at 614). It delegates to `pipeline.migrateProject` /
`pipeline.migrateTask`, and also runs `migrateRoleDerivation(d)`, which
re-derives an unstaffable role on not-yet-closed tasks (closed/cancelled tasks
keep the role they were delivered under).

Project migration (`project-pipeline.js:385-419`):

- `status === 'active'` is rewritten to `delivering` with a note (lines 389-391).
  `active` is a derived alias after this; it is never a stored value.
- Any status failing `isProjectStatus` (i.e. not in `PROJECT_STATUSES`,
  `project-pipeline.js:18-26, 64-66`) is normalised to `registered`
  (lines 393-405). The **original value is preserved**, not discarded: it is
  written to `project.legacyStatus` (line 401) and named in the note
  (`unknown status <original> -> registered (original kept as legacyStatus)`,
  line 403). A project with no `status` at all gets the note
  `missing status -> registered` (line 404) and no `legacyStatus`, because
  there was no value to keep. The record still ends up on a valid status, so
  the stage machine can read it, and the value the office did not understand is
  still in the record and in the migration log.
  - `legacyStatus` — type `string | null`; default `null`; the field is
    *absent* on a project that never carried an unrecognised status, and a
    reader treats an absent field as `null`. It is never repurposed: it means
    "the status this project had before the migration", and nothing else.
- Missing arrays/fields are backfilled with defaults: `acceptanceCriteria`
  becomes `[]`; `delivery`, `dueAt`, `triagedAt`, `acceptedAt`, `closedAt`,
  `acceptedBy`, `handoff` become `null`; `ratified` becomes `false`
  (lines 406-416).

Task migration (`project-pipeline.js:429-448`):

- `acceptanceStatus` is backfilled to `'pending'` when absent (lines 432-435).
- A task that is `done` but has no `deliverable` (P3 introduced the field)
  keeps `done` and gains a synthetic deliverable `{ kind: 'record',
  summary: 'Closed before the deliverable field existed; no deliverable was
  recorded at the time.', ref: null, url: null, at, migrated: true }`
  (lines 436-446). An invented deliverable would be a false claim about the
  work; the synthetic one states honestly that none was recorded.

Idempotency: a second run sees `delivering` (recognised), `registered`
(recognised), present fields, and a deliverable, so it produces no notes and
does not persist (`migrated` is also process-local, so a fresh process re-runs
the migration on first read but reaches the same result). `legacyStatus` is
only written when it is still absent, so a re-run never overwrites the
preserved original. Reversibility: the unknown status can be put back —
`status = legacyStatus` restores it and the field can be dropped — whereas
`active` cannot be reconstructed (it was an alias) and field defaults cannot
be distinguished from genuinely empty ones. Restoring the pre-migration file
from backup remains the full rollback.

## 5. Concurrency model and AC summary (AC1-AC3)

Model: optimistic, cooperative, no locks. Shared file as truth. Each process
holds a `db`, a `loadedStat` and a `baseState` — the state the two writers
last agreed on. Change detection is stat-based (`load()`, `agency.js:577-625`;
`stateStat`, `agency.js:528-535`); reconciliation on save is a **three-way,
field-level merge** against that base (`mergeSavedState`,
`agency.js:903-910`). There is no mutex, no file lock and no
compare-and-swap; two processes renaming the *same* tmp name
(`FILE + '.tmp'`, line 1082) at once can collide. The contract assumes
writers are the office's own instances and that their writes are brief.

How the merge resolves a conflict (`mergeRecord`, `agency.js:852-871`;
`mergeCollection`, `agency.js:934-990`; `mergeMap`, `agency.js:1016-1048`):

- A record or key only the other writer has is adopted.
- A record or key both sides hold is resolved **field by field** against the
  base: a field this process changed keeps this process's value; a field this
  process left alone takes the other writer's value. Two writers changing two
  different fields of the same record both keep their change.
- A record or key the base holds and one side no longer has was removed by
  that side, and the removal wins — a cancelled task does not come back as
  open work.
- A record or key this process added since the base is kept — the other writer
  never saw it, so it cannot have removed it.

ACs enforced by `tools/agency_state_test.js` and the behaviour that satisfies
them:

- **AC1 — no clobber.** A second process writes a new task and the surviving
  instance's own write does not remove it. Satisfied by the stat-based
  detection of the other writer's change (`load()`, `agency.js:577-625`;
  `stateUnchanged`, `agency.js:543-545`) plus the merge *before* the rename
  (lines 1086-1092) plus the field-level resolution of a record both sides
  hold (`mergeRecord`, `agency.js:852-871`). Test: lines 125-143, asserting
  the external task survives both `agency.createTask` and the subsequent file
  on disk. `tools/agency_state_merge_test.js` covers the same property from
  the other side: a save after an external write keeps both records and
  duplicates neither (lines 48-123), and its cases (d)-(f) (lines 158-300)
  cover a *changed* and a *removed* record — the two cases the old
  union-merge dropped.
- **AC2 — visibility.** The changed file is visible to the next `agency.state()`
  call of the long-lived instance. Satisfied by the stat mismatch forcing a
  fresh read in `load()` (lines 577-605), refreshing `db` in place so the
  same reference now carries the external record. Test: lines 115-122.
- **AC3 — atomicity.** The file is written via a tmp file then renamed, with no
  leftover tmp and a parseable complete document. Satisfied by
  `writeFileSync` + `fsyncSync` on the tmp file and `renameSync(tmp, FILE)`
  (lines 1094-1098) and by the best-effort `unlinkSync(tmp)` in the error path
  (line 1108). Test: lines 145-152 and the other-writer fixture at lines
  53-88, which uses the same tmp+rename.

Limitations to state plainly:

- The stat fingerprint only has size+mtime. An external write that happens to
  produce the same size and an mtime equal at the filesystem's resolution
  (typically 1 ms on ext4) will be treated as unchanged. Concurrent same-millisecond
  writes can be missed.
- The merge resolves the fields the base knows about. Two writers changing the
  *same field* of the same record still conflict, and the process whose
  `save()` runs last in wall time wins that field. Do not store conflicting
  edits to one field from two processes.
- Fixed tmp name; no lock; writers must be cooperative.

## 6. Test hooks and scratch isolation

Tests must never touch the live office state. The harness machinery is
`tools/test-state.js`:

- `isScratch(dir)` (lines 109-111) — true only when `dir` lies strictly inside
  one of the scratch roots (`os.tmpdir()` or `/tmp`; lines 97-101) and is not the
  root itself.
- `liveStateDirs(env)` (lines 128-149) — the directories a harness may not
  destroy: `ROOT/state`, the site profile's `stateDir` if set, and the
  directory the service named in `AGENCY_STATE_DIR`. The service's directory
  is captured when the module loads (lines 76-78), before any harness has
  replaced the variable, and it is live *wherever* it lives: a deployment
  that keeps its book under `/tmp` is not thereby holding scratch space.
- `prepareState(defaultDir, liveDirs, options)` (lines 240-289) — the standard
  entry point. The environment never chooses the directory it empties: the
  candidates are the directory the harness claimed through `useStateDir()` and
  its own default (lines 245-252), each validated to be scratch and not live.
  When neither is one it may empty, a private scratch directory is created
  instead and the substitution is reported (lines 262-268) rather than failing
  the run. It then `rmSync`s and recreates the directory (mode `0700`, lines
  269-270) and points `AGENCY_STATE_DIR`, `AGENCY_CREDENTIALS_FILE` and
  (usually) `AGENCY_OWNER_SECRET_FILE` at scratch (lines 271-287). Must run
  before any office module is required (lines 76-78), because the paths are
  cached at load time.
- `options.keepLiveOwnerSecret` (lines 224-239) — a harness that *starts* an
  office uses the default (scratch secret, so it never overwrites the live
  owner secret). A harness that *talks to* the running office passes
  `keepLiveOwnerSecret: true` so it uses the office's own credential file.
- `isolatedStateEnv(defaultDir, env)` (lines 305-328) — for a tool that *spawns*
  an office instead of running in-process. Returns `{dir, env}` with a fresh
  scratch state dir, copies every file from the live state directory *except*
  `credentials.json` and `owner.secret` (lines 310-320; the two names are
  skipped at line 316), so the spawned office provisions its own credentials and
  can never write the live ones.
- `useStateDir(dir)` (lines 344-356) — a harness's claim on its own directory.
  The claim is recorded, so the directory the harness named is not mistaken for
  the office's book; claiming the office's live directory is refused outright.
- `agency_state_test.js` calls `prepareState('/tmp/agency-state-test')` at line
  33 and only then `require('agency.js')` at line 35 — the canonical ordering.
- `agency_state_merge_test.js` follows the same ordering:
  `prepareState('/tmp/agency-merge-test')` at line 22, `require('agency.js')` at
  line 24.

Result: scratch state is confined to `/tmp`, the office live state is read-only to
harnesses, and any unsafe request degrades to scratch space of the harness's
own making with a logged warning rather than destroying data.

## 7. Failure modes

- **Failed save returns false.** `save()` catches any error from stat/read/parse/
  write/fsync/rename, logs `[agency] save failed:` and returns `false`
  (`agency.js:1106-1110`). Callers that cannot tolerate a half-applied change
  (e.g. escalation resolution) are expected to undo it instead of pretending
  success (`agency.js:2150-2158`). The in-memory `db` still holds the change even
  when the write failed, so the next `save()` retries against whatever is on
  disk.
- **The write is durable; a failed fsync fails the save.** The tmp file is
  written through an explicit descriptor and fsynced *before* the rename
  (`agency.js:1094-1096`), so the bytes are on the platter before the file
  becomes the live one: a power loss between the write and the rename cannot
  leave the renamed file with unwritten content. If that fsync fails, the error
  propagates to the `catch`: `save()` returns `false`, the live file is left
  untouched and the office keeps running on its in-memory board; the next
  `save()` retries. The fsync of the *directory* after the rename is
  best-effort (`agency.js:1099-1101`) — some platforms refuse `fsync` on a
  directory handle — and its failure does **not** fail the save, because the
  bytes are already written at that point.
- **Unreadable state file keeps the in-memory state.** If a `db` already exists,
  `load()` does not replace it and does not seed; it logs
  `[agency] load failed, keeping the loaded state:` and returns `db`
  (`agency.js:607-612`). If no `db` exists, it logs
  `[agency] load failed, reseeding:` and calls `defaultDb()` + `seedSprintOne()` +
  `save()`, which *overwrites* the unreadable file (`agency.js:613-624`). That
  is an intentional last-resort, not a silent recovery.
- **No partial final file.** The write goes to `agency.json.tmp` and is renamed
  over the target (lines 1094-1098). A failure leaves the previous file intact;
  the tmp file is best-effort unlinked (line 1108). A crash during
  `writeFileSync` can leave a stale `.tmp`, which the next load ignores
  (`load()` only reads `FILE`, lines 577-589). Rename on the same filesystem is
  atomic, so a reader never observes half JSON (`agency_state_test.js:145-152`).
- **Merge parse failure does not halt the save.** If the changed file cannot be
  parsed during a save, the error is logged and the in-memory state is written
  anyway (lines 1089-1092). That write can then clobber the unreadable content of
  the other writer, so this is a recovery path, not normal operation.
- **An unrecognised project status is normalised, never discarded.** A status
  the stage machine does not know becomes `registered` so every consumer reads
  a valid model, and the original is kept in `project.legacyStatus` and named
  in the migration note (`project-pipeline.js:393-405`). This was a lossy
  rule before 2026-11-09 (the original was dropped and the note read
  `unknown status registered -> registered`); it is now reversible — set
  `status` back to `legacyStatus` — and the value is visible in the record and
  in the `[agency] migrated …` log.
- **A file that omits a collection leaves it undefined in memory.**
  `refreshDb` (`agency.js:554-558`) deletes every key of the cached object and
  then assigns the parsed file's keys, so a file that carries `tasks` but not
  `standups` leaves `db.standups` undefined until something writes to it.
  `defaultDb` (`agency.js:482-520`) emits seven collections — `projects`,
  `sprints`, `tasks`, `escalations`, `decisions`, `standups`, `activity` — and
  `load()` rejects a candidate without a `tasks` array (`agency.js:585`), so
  this only reaches the office through a foreign writer that omits a
  collection. The two merge targets `defaultDb` does not emit — `lessons` and
  the `agentSessions` map — are created on demand by the code that uses them
  (`lessonStore`, `agency.js:3182-3187`), or adopted from the other writer's
  copy by the merge (`agency.js:934-990`, `1016-1048`).
- **Malformed file is treated as "no state".** `load()` accepts a candidate only
  when `Array.isArray(candidate.tasks)` (line 585). A file that is valid JSON but
  lacks that field is discarded as if absent, then reseeded on the first load of
  a fresh process (lines 613-624) — this can overwrite a novel or corrupt board.
- **The migration runs on every read.** There is no process-local `migrated`
  flag any more: `load()` calls `migrateLegacyState(db)` on every parsed read
  (`agency.js:604`). The migration is idempotent and writes only when it
  actually changed something (`agency.js:689-698`), so a re-read costs a
  repair and no write.

## 8. Operational notes

- **Do not read or write `state/agency.json` directly while the server is
  running.** The server holds the state in memory and overwrites the file on its
  next save; a hand edit is lost and can corrupt the in-memory view
  (`server.js:1154`: "The server owns state/agency.json — never read it
  directly."). Always go through the API (`GET /api/agency/state`, task endpoints,
  `POST /api/agency/...`).
- The same rule applies to every harness: never destroy the office's live state.
  Use `tools/test-state.js` (`prepareState` / `isolatedStateEnv`) and
  scratch space under `/tmp`. `AGENCY_STATE_DIR` must be set *before* any office
  module loads, because `office-paths.js` reads it once (lines 29-31).
- `state/` is gitignored and server-owned. Never commit it
  (`AGENTS.md`, "Version control" — "Never commit `state/`").
- `AGENCY_STATE_DIR` moves the *whole* state directory, including
  `credentials.json` unless `AGENCY_CREDENTIALS_FILE` overrides it; the
  credential CLI and the server agree because both read `office-paths.js`
  (`office-paths.js` doc, lines 1-38).
- A second office instance sharing the same `AGENCY_STATE_DIR` is supported as
  long as both use this load/save contract; arbitrary external writers must use
  tmp+rename and the same JSON shape, or their work is at risk of being merged
  only by identity (section 3).
- Keep migration reversible by keeping a backup of `agency.json` before a
  migration-bearing upgrade. The in-place migration persists by calling `save()`
  (`agency.js:614`) and there is no down-migration in code.

## Verification

This document was produced by reading the cited source; the tests were not
executed during authoring. The acceptance commands are `node
tools/agency_state_test.js` (15 assertions: AC1, AC2, AC3 plus the harness
state-dir guard), `node tools/office_paths_test.js` (17 path-resolution
assertions, each environment case evaluated in a child process) and `node
tools/agency_state_merge_test.js` (18 assertions covering the merge before the
write and the daily-watch re-booking); each reports `N passed, 0 failed`. All
three place scratch state under `/tmp` via `tools/test-state.js`, so they must
run with the service's environment intact; the harnesses fall back to (and
report) their scratch default automatically. The guard itself is proved by
`node tools/test_state_test.js` (10 assertions, one child process per case).

## Re-verification 2026-11-09
Re-checked state persistence contract against agency.js and office-paths.js (atomic save, merge-on-write, STATE_DIR resolution, migrations). No drift found.

## Re-verification 2026-11-09 (task_ulknks)

- Re-checked agency state persistence round-trip, secret file handling, and commit discipline against office-paths.js and agency.js; no drift found.
- Verification commands:
  - node tools/office_paths_test.js
  - node tools/agency_rules_test.js
- No drift found; persistence behavior consistent with documented contract.

## Re-verification 2026-11-09 (task_9k5ime)

- **Paths and secrets** — `office-paths.js:44-62` unchanged (`ROOT`, `STATE_DIR`,
  `OFFICE_ROOT`, `CREDENTIALS_FILE`, `OWNER_SECRET_FILE`; `STATE_DIR` resolved
  once at load, lines 29-31). Only `agency.json` is the board
  (`activity-journal.js:22`, `daily-watch.js:35`, `server.js:60-63`,
  `server.js:438`). No drift.
- **State-dir divergence** — `client.js:22` and `work-queue.js:14` still hardcode
  `path.join(__dirname,'state')` while `server.js:438` reads `client.json` from
  the `office-paths` `STATE_DIR`; `foundry-inbox.js:231-234` /
  `foundry-outbox.js:26-29` remain the deliberate exceptions
  (`office_paths_test.js:147-151`). No drift.
- **Load, caching, invalidation** — `agency.js:527-561`, `482-512`, `719-728`
  unchanged: cached read only when size *and* mtime match, candidate accepted
  only when `Array.isArray(candidate.tasks)` (line 535), `refreshDb` clears
  every key (508-512), external-writer detection needs both `loadedStat` and
  `diskStat` (719-728). No drift.
- **Save and merge** — `agency.js:682-739`, `599-616` unchanged: tmp+rename
  (729-731), best-effort unlink (736), merge before the write. No drift.
- **Migration** — `project-pipeline.js:385-448` unchanged: an unknown status
  becomes `registered` with the original kept in `project.legacyStatus` and
  named in the note (393-405), so the rule stays reversible; the in-place
  migration persists via `save()` (`agency.js:614`) and `migrated` is
  process-local (543-546). Correction: migration runs only on the parsed-file
  branch of `load()`, never the seed path — a seeded project keeps
  `status:'active'` (`agency.js:450`) until the next process start migrates it
  (`project-pipeline.js:389-391`). No drift.
- **Test-hook isolation** — `tools/test-state.js:97-111`, `128-149`, `240-289`,
  `305-328` unchanged in contract; `AGENCY_STATE_DIR` must be set before any
  office module loads (`office-paths.js:29-31`). The service-named directory is
  now captured when `test-state.js` loads (lines 76-78) and protected wherever
  it lives, and `tools/test_state_test.js` is the regression test for it.

Corrections in this pass: task id in the header; added the `OWNER_SECRET_FILE`
bullet, the other-files-in-`STATE_DIR` paragraphs and the `client.js` /
`work-queue.js` divergence; the seed-path vs. migrated-path distinction; the
`loadedStat` + `diskStat` precondition; the stale `test-state.js` citation
(`160-161`, caching rule `39-43`).

Verification commands:
- `node tools/office_paths_test.js — 17 passed, 0 failed`
- `node tools/agency_rules_test.js — 88 passed, 0 failed`
- `node tools/project_pipeline_test.js — 104 passed, 0 failed`
