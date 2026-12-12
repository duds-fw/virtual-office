<!-- office:board-history-record -->
# Harbor Resumed — Owner Decision (2026-12-09)

## Owner order

"Harbor is resumed, not retired." (task_kptsri, proj_3u0ejx)

## Evidence

- pid 575692 running (`/home/stocks/virtual-office/server.js`).
- HTTP 200 on http://127.0.0.1:9013/.
- HTTP 401 on /api/health (credential required, same as Foundry).

## Reconciliation

- Overrides task_jlmvrx frozen stance ("kept frozen pending owner decision").
- Harbor 9013 stays up; no signals sent to 771209/575689/575692.
- Harness server 799597 on 127.0.0.1:38021 retired under task_nw1zg7
  (see ops-harness-38021-retirement.md).
- Manifest `/var/lib/opencode-watch/strays-manifest.txt` retained.
- No config changes applied. Reversible via manifest commands if needed.