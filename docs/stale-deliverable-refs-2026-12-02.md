<!-- office:board-history-record -->
# Stale deliverable refs on closed tasks — 2026-12-02

Result (one line): 40 of the 214 closed tasks carry a deliverable ref that no
longer resolves — the guard that refuses such a ref is in place and every one of
these records predates it, so the finding is reported and the history is left
alone.

## What was measured

`deliverable-ref.js` `resolveRef()` was run against the ref of every task on the
board. 213 tasks carried a deliverable ref; 40 of those refs do not resolve,
all with the reason `unresolved_deliverable_ref`:

| Class | Count | Example |
|---|---|---|
| A file that exists today in a registered repository, recorded **without** the `<repository>:` qualification | 35 | `docs/13-deployment/operations-runbook.md` (34 in `lims`, 1 in `stocks`) |
| A path that exists in no registered tree | 5 | `backend/auth/auth.go`, `backend/audit/audit.go`, `backend/core/core.go`, `backend/dashboard/dashboard.go`, `backend/modules/provider.go` |

`task_jze0xl` (the 2026-11-23 token watch) is the clearest of the first class:
it closed with `ref: docs/token-watch-2026-11-24.md`, a file that lives in the
`stocks` tree and was recorded as if it were in the office root. `task_wffdl7`
(`stocks:docs/token-watch-2026-11-29.md`) is the same file correctly qualified
and it resolves — the qualification is what makes the difference.

## Why it is reported and not repaired

- The guard works and is proven by a check, not by inspection:
  `tools/deliverable_ref_check.js` is **49 passed, 0 failed**, and it plants a
  task whose ref names no file and sees the write refused with
  `unresolved_deliverable_ref` before any mutation. The office refuses to close
  a task on a ref it cannot resolve.
- Every one of the 40 sits on a task that is already `done`. A ref is written
  while a task is open, and the guard refuses it there; these rows were written
  before the guard existed and were closed afterwards.
- Rewriting the refs of closed tasks would rewrite the office's own record of
  what it claimed it had produced at the time. The claim is what the ref says;
  the file it points at has since moved to another repository. Repairing the
  pointer is an owner's call about the record, not a defect fix.

## What is left

The 40 rows stay as they are. If the owner wants the record corrected, the
repair is mechanical — qualify the 35 with the repository the file actually
lives in (`lims:` / `stocks:`), and decide separately what the 5 backend source
paths should point at — and it belongs to a project of its own, as the office's
practice for a change to closed records requires.
