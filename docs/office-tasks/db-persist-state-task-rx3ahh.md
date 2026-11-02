State persistence baseline (task_rx3ahh): `agency.js` owns the in-memory db and its `save()`; `server.js` never reads or writes `state/agency.json` directly.
Single writer on the event loop; atomic write is tmp + rename in the same directory, `save()` returns boolean, `fsync` hardening only.
Reads are side-effect free; `state()`, `metrics()`, `currentStandup()` derive in memory and persist only via explicit write paths.
`state/` stays gitignored/server-owned, is never committed, and external edits are lost by design (go through the API).
Non-destructive load: missing or non-array collections coerce to `[]` individually; an unparseable/non-object root quarantines as `agency.json.corrupt.<timestamp>` and seeds defaults without loss.
Migration runs on read via `migrateLegacyState`, returns `{ changed, notes }`, preserves unknown statuses under `_legacy` (no silent downgrade).
Code rollback vs data rollback are separate; newer `schemaVersion` is preserved (`save()` no-op) rather than overwritten.
Housekeeping/pruning happens at write time only; oversized legacy files are never silently truncated on load.
Recoverability: copy with `.bak-<timestamp>` before intervention; restore only while server is stopped.
No harness or test may touch live `state/`; all checks use isolated `AGENCY_STATE_DIR`, with harness isolation enforced in tests.