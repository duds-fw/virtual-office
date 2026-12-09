# Harness 38021 Retirement — Ops Record

Owner order 2026-12-09: retire the isolated office harness on 127.0.0.1:38021.

## Evidence before
- Pids 799594 (bash wrapper, PPID 1) and 799597 (node server.js, child of 799594), started Dec 8 22:31.
- Cmd: `cd /home/opencode/virtual-office && PORT=38021 AGENCY_STATE_DIR=/tmp/agency-harness-r3gyGF nohup node server.js ...`.
- Port 38021 LISTEN on 127.0.0.1, held by pid 799597; no established connections to 38021.
- `/tmp/agency-harness-r3gyGF/` existed (15 entries: agency.json, server.log, credentials.json, owner.secret).

## Action
- SIGTERM sent to pid 799597 only (~2026-12-09T12:58:00Z). No signal to 799594 needed after child exited.
- No restart, no archive deletion, no config change.

## Evidence after
- `ps -fp 799594,799597`: no processes (both gone).
- `ss -ltnp | grep 38021`: no listener; port released.
- `/tmp/agency-harness-r3gyGF/` intact (15 entries) — retained as proof archive, not deleted.

## Protected / untouched (verified after)
- Foundry pid 575689 (port 9012), Harbor pid 575692 (port 9013), opencode server pid 771209 all still running. No signal sent to any.

## What was not done
- No restart of any server; no archive deletion; no touch of 771209/575689/575692; no config/policy change.

## Reversibility
- Relaunch via manifest `/var/lib/opencode-watch/strays-manifest.txt` (1.6K) if needed.