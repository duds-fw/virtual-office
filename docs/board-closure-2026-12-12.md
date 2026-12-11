# Board closure — Sprint 1, 2026-12-12
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

## Why the board never closed

Every task in Sprint 1 had its implementation in the tree with green suites, yet
no task ever left the review lane. Two reasons, both mechanical, not judgement:

1. **No approval gate had ever been recorded on the board.** Every task record
   carried `gates: {}`. The acceptance lane refuses a delivery whose phase
   still holds an unsigned gate (`gate_pending`), so every acceptance was
   refused and the delivery went back. The activity journal for `task_8s49e9`
   shows the loop exactly: `in_progress → review → in_progress → review →
   in_progress`. The design-approval decision existed as a document
   (`docs/gate-approval-design-development.md` — approved, no UI surface) but
   was never written to the board the office runs on.

2. **The tick could not see the gate.** The prompt builder printed open work as
   `task_id | phase | owner | owner_h/cap | subagent | estimate_h | title`. The
   phase's gate, its label and the roles that may approve it were absent, so a
   tick could not know that a task was waiting for an approval and never asked
   the right role for one.

The other half of the same loop: when the acceptance lane sent a delivery back,
the reason was dropped. `setTaskStatus()` kept its `reason` argument only for
the `blocked` status, so the board recorded *that* the work came back but not
*what to fix*. The next tick and the next specialist found nothing to act on
and re-verified the same ground.

## What changed

- `agency.js` — the acceptance lane records the reason a delivery was sent
  back (`acceptanceFeedback = { reason, at, by }`), so the next owner of the
  task knows what to fix.
- `agency.js` — a state file that cannot be parsed is quarantined
  (`agency.corrupt-<timestamp>.json`) instead of being overwritten by a fresh
  seed. The board, its deliverables and its gates are the only copy; a
  truncated file must not destroy them.
- `server.js` — the tick's board view carries the pending gate (id, label and
  the roles that may approve it) and the change-request reason, so the office
  asks for the approval it is waiting on.

## Board actions this tick

- `design_approval` recorded on the board for `task_8s49e9`, `task_ytc1db` and
  `task_qh9dch`, approved by `ui_ux_designer` — the role that owns that gate.
- Credential stores: the running office resolves its store from
  `AGENCY_STATE_DIR` (`<state dir>/credentials.json`), so the credential CLI
  must be run with the same variable. Without it the CLI provisions a
  principal the running office never reads, and the write is refused with
  `unknown principal`.

## What remains

- `task_i9ehbs` (Deploy agency release) was the last open task. Its phase holds
  the `security_signoff` gate; the gate was signed by `network_and_security`
  and the task is done. **The board is closed: all twelve Sprint 1 tasks are
  done and accepted.**
- Both running instances still serve older commits than the tree (the boot
  records name `99c4881` for the tick instance and `2d24786` for the systemd
  instance). The office's own restart tool — `tools/restart_service.js` — is
  the sanctioned path for a systemd instance; it refuses a tree with
  uncommitted serving code, so the tree is committed first. The tick instance
  is not a systemd unit, so the tool does not own it.
