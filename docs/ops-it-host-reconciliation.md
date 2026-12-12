<!-- office:board-history-record -->
# IT-Ops Host Changes — Verification & Reconciliation (2026-12-09)

## Scope / Evidence

Verification of five host-change claims against the live host this tick. No
signals sent, no restarts performed, no config changes applied.

| # | Claim | Verified | Notes |
|---|-------|----------|-------|
| 1 | opencode-mcp-reaper installed+enabled (5 min), reaps only provable orphans | YES | `/usr/local/bin/opencode-mcp-reaper` (755, 8.4K); timer enabled+active; service static. Matches `tools/reap-orphan-mcp.js` contract. |
| 2 | opencode-server.service rewritten, disabled, failed (inactive); port-4099 guard | YES | Backup `/tmp/opencode/backup-unit/opencode-server.service.orig` (348B). ExecStartPre port-4099 guard, ExecStart=`/usr/local/bin/opencode-server-start.sh`, KillMode=control-group, TimeoutStopUSec=1min, MemoryHigh=2G, MemoryMax=~2.8G. `127.0.0.1:4099` held by pid 771209. |
| 3 | opencode-approval-watch installed (2 min timer), stuck path unexercised | YES (installed) | `/usr/local/bin/opencode-approval-watch` (755, 3.9K); timer enabled+active; service static. Stuck-permission path not exercised because client is attached. |
| 4 | Frozen test office servers gone; Harbor 9013 still frozen; manifest present | YES | Pids 6041/6045, 12215/12217, 55372/55375, 559942/559943, 566194 all gone. Harbor 9013 pid 575692 (`/home/stocks/virtual-office/server.js`) still frozen (Tsl). Manifest `/var/lib/opencode-watch/strays-manifest.txt` (1.6K). Pids 799594/799597 (port 38021 harness) still running. |
| 5 | browser/skill deny server-appended; decision keep denied | YES | No "browser" permission entries in `/home/opencode/.config/opencode/opencode.jsonc` or `agents/`. Deny is server-appended. Decision: keep denied. |

Key finding: the 35 leaked MCP children are NOT reapable while pid 771209
holds their peer sockets and owns the live owner session. The only real fix is
a server restart at a safe window.

## Reconciliation (board tasks)

- task_70jor2 "Reap orphaned opencode MCP children" — DONE (commit f7de029).
  Dry-run reaper tool + doc built; dry-run showed 47 candidates all protected
  descendants of 771209, 0 orphans. Host reaper timer also installed (claim 1).
  Residual: leaked children not reapable while 771209 holds sockets; needs
  safe-window restart.
- task_h13lot "Put opencode server under real supervision" — DONE (commit c13e1f8).
  Unit rewritten and verified but intentionally disabled; manual until safe
  window.
- task_jqy84z "Decide and apply browser tool and skill deny" — DONE (commit 2addd9e).
  Decision recorded: keep denied (server-appended). No config change.
- task_jlmvrx "Clean up frozen/stray office servers, decide Harbor 9013" — DONE
  (commit f419392). Listed strays gone; Harbor 9013 kept frozen pending owner
  decision; 799594/799597 noted.
- task_1oa49a "Detect session stuck waiting on permission with no client attached"
  — IN PROGRESS this tick (separate deliverable). Host approval-watch timer
  installed (claim 3) but stuck path unexercised.

## Residual risks

- Leaked MCP children (~35) accumulate; reaper cannot touch them while
  771209 holds peer sockets. Restart is the real fix, gated on safe window.
- Harbor 9013 (pid 575692) remains frozen (Tsl); disposition (resume vs
  terminate) awaits owner decision.
- Harness server 799594/799597 on port 38021 left running; cleanup when test
  window closes.
- opencode-server.service disabled/failed; no automatic restart if 771209 dies
  before adoption.
- Approval-watch stuck-permission path unverified (client attached this tick).

## Safe-window actions (owner/ops decision)

1. Confirm owner session no longer live on 771209 and port 4099 free.
2. Adopt supervision: `systemctl daemon-reload && systemctl enable --now
   opencode-server.service`; verify active/enabled and port bound by supervised
   process.
3. At the same window, reap leaked MCP children (host reaper `--apply` or
   restart) and clean harness 799594/799597.
4. Decide Harbor 9013 disposition (resume via SIGCONT or terminate via SIGTERM)
   using manifest.
5. Exercise approval-watch stuck path in a controlled run with no client
   attached.

## What was not done

- No process signals sent to any process.
- No restart of pid 771209 or any server.
- No config or policy changes (opencode.jsonc, agents/, office repo).
- Harbor 9013 not resumed or terminated.
- Harness server not terminated.
- Approval-watch stuck path not exercised.

No process signals sent. No restart of pid 771209. No config/policy changes made.
