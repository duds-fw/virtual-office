<!-- office:board-history-record -->
# Stray / Frozen Office Servers — Cleanup Decision

## Evidence

- Frozen/stray office server pids 6041/6045, 12215/12217, 55372/55375,
  559942/559943, 566194: verified GONE this tick (no running process).
- Harbor office: 127.0.0.1:9013, pid 575692, `/home/stocks/virtual-office/server.js`.
  Verified 2026-12-09: process running, HTTP 200 on `/`, 401 on `/api/health`
  (credential required, same as Foundry). **RESUMED, not retired** per owner
  decision (task_kptsri). Harbor stays up.
- Harness server: pid 799597 on 127.0.0.1:38021, `/home/opencode/virtual-office/server.js`.
  Retired by owner order in task_nw1zg7 (see ops-harness-38021-retirement.md).
- Manifest with relaunch commands: `/var/lib/opencode-watch/strays-manifest.txt` (1.6K).
- Live owner server pid 771209 left untouched (no signal sent).

## Decisions

- Retired/confirmed gone: frozen test office servers 6041/6045, 12215/12217,
  55372/55375, 559942/559943, 566194. No action needed; already absent.
- Harbor 9013 (pid 575692, /home/stocks/virtual-office/server.js): RESUMED.
  Owner decision 2026-12-09 overrides prior "kept frozen pending owner decision".
  Harbor stays up; no signals sent.
- Harness 799597 on port 38021: retired under task_nw1zg7.

## What was not done

- No signal sent to any process this tick (incl. 771209/575689/575692).
- No restart of pid 771209 or any server.
- No config changes applied.

## Reversibility

- Harbor 9013 (575692): reversible via SIGCONT/SIGTERM using manifest/known
  command; only after owner confirmation.
- Relaunch commands for retired servers: `/var/lib/opencode-watch/strays-manifest.txt`.

## Next action

- Harbor 9013 stays up per owner decision; no further disposition needed.
- No further action on retired pids or harness 38021.
- No signals sent. No config changes. Manifest retained.