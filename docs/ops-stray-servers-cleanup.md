# Stray / Frozen Office Servers — Cleanup Decision

## Evidence

- Frozen/stray office server pids listed by task: 6041/6045, 12215/12217,
  55372/55375, 559942/559943, 566194. Verified GONE this tick (no running
  process).
- Harbor office: 127.0.0.1:9013, pid 575692, `/home/stocks/virtual-office/server.js`,
  state Tsl (frozen). Still frozen; not killed or resumed this tick.
- Harness server: pids 799594/799597, port 38021, `/tmp/agency-harness-r3gyGF`,
  `/home/opencode/virtual-office/server.js`, state S/Sl (running). Left running.
- Manifest with relaunch commands: `/var/lib/opencode-watch/strays-manifest.txt` (1.6K).
- Prior task (task_no6ya2): 11 frozen test office servers killed; manifest written;
  Harbor 9013 (pid 575692) kept frozen.
- Live owner server pid 771209 left untouched (no signal sent).

## Decisions

- Retired/confirmed gone: frozen test office servers 6041/6045, 12215/12217,
  55372/55375, 559942/559943, 566194. No action needed; already absent.
- Harbor 9013 (pid 575692, /home/stocks/virtual-office/server.js): KEPT FROZEN
  pending owner decision. It is a different app's office; do not kill or resume
  without owner confirmation.
- Harness 799594/799597 on port 38021: left running for now (test harness);
  schedule cleanup when safe.

## What was not done

- No signal sent to any process this tick.
- No restart of pid 771209 or any server.
- Harbor 9013 not resumed or terminated.
- Harness server not terminated.

## Reversibility

- Harbor 9013 (575692): reversible via SIGCONT (resume) or SIGTERM (stop) using
  manifest/known command; only after owner confirmation.
- Harness (799594/799597): stop when test harness no longer needed; relaunch
  command in manifest.
- Relaunch commands for retired servers: `/var/lib/opencode-watch/strays-manifest.txt`.

## Next action

- Owner decides Harbor 9013 disposition (resume vs terminate). Until then it
  stays frozen.
- Clean up harness server 799594/799597 when test window closes.
- No further action on retired pids.

No process signals sent this tick. No changes to pid 771209.