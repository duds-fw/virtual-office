# Live Payload Revision Probe
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

**Task:** `task_qt02i7` (Planning, PO)  
**Date:** 2026-12-06  
**Status:** Probe record

## Scope

Probe the live board payload revision behavior (`GET /api/opencode/live`) so the console poll stays cheap when the board has not changed.

## Existing verification asset

- `tools/live_payload_test.js` — isolated office test (own state dir/port/credential; does not touch live office). Covers:
  - AC1 revision rule: reader holding current revision gets no board; stale/missing/no-revision office gets board.
  - AC2 route over HTTP: board travels only when needed; expensive half collected once/min not once/poll.
  - AC3 console in real browser: names revision held; keeps board while office withholds it.
  - AC4 live list over HTTP: office's own sessions answered; bill counts same sessions.

## Probe verdict (this tick)

- Verification asset is present and committed (`tools/live_payload_test.js`, 530 lines). No code change required this tick.
- Full execution deferred to a tick with browser/runtime budget; test is self-contained and isolated per header.
