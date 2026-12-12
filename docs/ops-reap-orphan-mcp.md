<!-- office:board-history-record -->
# Reap orphaned opencode MCP children

## Problem

Chloe PWA reconnects spawn new opencode MCP children that are never reaped
(upstream: https://github.com/anomalyco/opencode/issues/46035). Over time
these orphan (reparent to init) and accumulate on the host.

## Evidence (snapshot)

- Live server: pid 771209 `/root/.opencode/bin/opencode serve --service`
  (PPID 1, ~5h). It owns many live MCP children (caveman-mcp, rea.mjs mcp,
  npm exec trello-mcp-server, uvx mcp-server-git, opencode-pty daemon). These
  are LIVE children of 771209 and must never be reaped.
- Defunct opencode children: pids 598801/598818 (PPID 569376) `<defunct>`.
- Stray frozen office servers are a separate issue (task_jlmvrx):
  pids 6041,12215,55372,559942,569375 etc.

## Script

`tools/reap-orphan-mcp.js` (Node, CommonJS, dependency-free).

## How to run

Dry-run first (default, no signals, exits 0):

    node tools/reap-orphan-mcp.js

Review the printed plan. To actually signal orphans:

    node tools/reap-orphan-mcp.js --apply

## Safety guarantees

- Default mode is dry-run; only `--apply` sends signals.
- Never reaps pid 771209 or any descendant whose ancestor chain reaches 771209.
- Never reaps a process whose parent is a live opencode server/session
  (`opencode serve` / `opencode-server`, or any running `opencode` process).
- Only reaps orphans: PPID 1 (reparented to init) or PPID dead/non-existent.
- Only targets processes matching the MCP patterns (caveman-mcp, rea.mjs mcp,
  mcp-server-git, trello-mcp-server, opencode-pty daemon, + sh -c wrappers).
- Apply mode: SIGTERM, wait 3s, then SIGKILL if still alive; each action logged.
- Skips self and prints a reason for every skip/reap.
- Emits a JSON summary to stdout: {scanned, candidates, orphans, reaped,
  skipped, errors, mode}.

## Status this tick

Apply was NOT executed. Only the script and this doc were written; a dry-run
design is provided. Actual signalling requires explicit operator confirmation.