# State persistence — agency state model

## Mechanism

Agency state is **not** in a SQL database. The office has zero runtime
dependencies, so the model is a single JSON document held in memory and
written to disk by `agency.js`.

- Public API entry points (`load`, `save` in `agency.js`) are the only
  allowed access. `load()` reads the file once into module-level `db`,
  migrates legacy records on read via `migrateLegacyState(db)` (which calls
  `pipeline.migrateProject` / `pipeline.migrateTask`), and never reseeds on a
  partial parse error path that would silently lose data — on parse failure it
  reseeds and logs the error.
- `save()` is the sole write path. It serialises `db` to a `.tmp` sibling and
  renames it over the live file, so the published file is never half-written.
  Returns `false` on failure so callers can undo in-flight changes rather
  than assume persistence succeeded.
- Reads are read-only: `currentStandup()` derives in memory; escalation-level
  derivation no longer saves on read (F-17). A read does not touch disk.

## File path

- `state/agency.json` — resolved via `site-paths.js` to
  `AGENCY_STATE_DIR/agency.json` (env override, else profile `stateDir`, else
  `<checkout>/state`). Source of truth for the board, tasks, roster, metrics,
  standups, activity.
- `state/` also holds `runs.json`, `projects.json`, `usage.json`,
  `autopilot_session.json`, `credentials.json`, `owner.secret`, written by
  `server.js` with their own tmp+rename for secrets (mode 0600 under 0700 dir).
- `state/` is gitignored and server-owned.

## Atomic tmp+rename

`agency.js:save()`:

```js
const tmp = FILE + '.tmp';
fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
fs.renameSync(tmp, FILE);
```

Rename is atomic on the same filesystem, so a crash mid-write cannot leave a
truncated board; the previous file survives until rename completes. The
`.tmp` sibling is the only transient artefact.

## In-memory ownership

- `agency.js` owns the in-memory `db`; `server.js` reaches it through the
  HTTP API only.
- The server holds state in memory and **overwrites the file on every tick**.
  Any direct edit to `state/agency.json` while the server runs is lost.
- Migration runs once at `load()`; running it twice is idempotent.

## Do-not-edit rule

- Never read or write `state/` directly while the server is running — go
  through the API (`GET/POST /api/agency/...`).
- Never commit `state/`. Secrets (`client.json`, owner secret) carry mode 0600
  and live only on disk, never in git history.
- No destructive field rewrite without authorisation; an unrecognised status
  is preserved/surfaced by `migrateProject` rather than downgraded silently.

## Test guard

- Harnesses never destroy the office's live state. `tools/test-state.js`
  resolves a scratch directory, refuses anything that conflicts with live
  state directories (`state/`, profile dir, or a non-scratch `AGENCY_STATE_DIR`),
  and falls back to its own scratch dir reporting the substitution. Run against
  scratch only; never point a harness at the live book.

Produced for task_a71erc.
```