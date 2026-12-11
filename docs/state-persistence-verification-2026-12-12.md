# State persistence verification — `task_ytc1db` (2026-12-12)
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

**Task:** Persist agency state to disk (Development, database_engineer).
**Purpose:** the board carried no deliverable for this task even though the
persistence layer is in the tree. This records that the layer satisfies the
task as it stands today.

## What the layer does, and where it lives

| Claim | Evidence |
| --- | --- |
| The board's book is one JSON document under the state directory | `agency.js:519` `defaultDb`, `office-paths.js` (`STATE_DIR`) |
| Every mutation is written to disk | `agency.js:1167` `save` |
| The write is durable: bytes fsynced through a descriptor, then renamed into place | `agency.js:1182-1188` |
| A half-written file cannot become the board | write goes to `FILE.tmp` and is renamed (`agency.js:1169,1185`); a failed write unlinks the temporary file (`agency.js:1195`) |
| Two writers do not lose each other's work | `agency.js:1173-1180` merges a changed on-disk state before writing |
| A state file this process cannot parse is kept, not overwritten | `agency.js:596` `quarantineStateFile` → `state/agency.corrupt-<timestamp>.json`; the load failure branch at `agency.js:680-694` keeps the bytes and seeds beside them |
| The board is read back from disk on start | `agency.js:647` `load` |
| Legacy records are migrated on read, never downgraded | `project-pipeline.js:453` `migrateProject`, `:497` `migrateTask` |

## Hygiene

- `state/` is listed in `.gitignore` and no file under it is tracked by git
  (`git ls-files | grep '^state/'` is empty), so the live board cannot enter the
  office's history.
- The credential store holds sha256 digests, never plaintext
  (`credential-store.js:51`), and no secret is written into the state file.

## Test evidence (run by the Orchestrator, 2026-12-12)

```
node tools/agency_state_test.js        -> 38 passed, 0 failed
node tools/agency_state_merge_test.js  -> 52 passed, 0 failed
node tools/state_migration_test.js     -> 45 passed, 0 failed
node tools/test_state_test.js          -> 10 passed, 0 failed
```

## Verdict

The persistence layer satisfies the task. No defect was found.

Earlier verification of the same work: `docs/state-persistence-verification.md`.
