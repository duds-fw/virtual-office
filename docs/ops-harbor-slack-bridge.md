<!-- office:board-history-record -->
# Harbor Slack bridge restore (2026-12-10)

## Task
- Board task: `task_1fv71l` (proj_3u0ejx, Operations, dso)
- Scope: Harbor only (`/home/stocks/virtual-office`, `/home/stocks/state`, Harbor process pid/port 9013). No Foundry, no opencode server, no shared config edits.

## Root cause
- Harbor Slack bridge (`/home/stocks/virtual-office/slack-bridge.js`, `botToken()`) read the OpenCode config with a strict `JSON.parse(...)` on the JSONC config file. The config contains comment lines, so parse failed with `Expected property name enclosed in double quotes` (char offset 2716), the catch returned `null`, and the bridge never started.
- Symptom (verified 2026-12-10, before fix/restart): `GET /api/ecosystem/status` on Harbor (9013, authenticated) reported `slack.running=false`, `slack.lastError="no Slack bot token"`, `stats.posted=0`, `stats.failures=12`, `stats.polls=0`, `started=true`. Harbor standup was recorded internally for 2026-12-09 but no standup message existed in `#harbor`; posts failed silently (`ecosystemSlack.post(...).catch(() => {})`).
- Foundry worked because its notifier (`collab-notify.js`) strips JSONC comments before parsing the same config.

## Fix
- Made Harbor `botToken()` JSONC-safe by adding a local `stripJsonComments()` (same approach as Foundry's collab-notify) and parsing with `JSON.parse(stripJsonComments(...))`. Existing precedence preserved: `SLACK_BOT_TOKEN` env first, then config tokens.
- Harbor code commit (harbor repo): `a739ebe fix(slack-bridge): strip JSONC comments when reading opencode config` (`/home/stocks/virtual-office`, branch `feat/skill-integration`). No secret values added; shared config not modified.

## Restart / state
- Sampled Harbor task count before restart (authenticated API): `5775`.
- Sent SIGTERM to Harbor pid `575692` (started Tue Dec 8 09:39:18 2026, cmd `/usr/local/bin/node /home/stocks/virtual-office/server.js`, PORT=9013 HOST=127.0.0.1). Process exited; port 9013 released.
- Started Harbor back on 127.0.0.1:9013 with same command/env (`PORT=9013 HOST=127.0.0.1 /usr/local/bin/node /home/stocks/virtual-office/server.js`). New pid `1898235` (started 2026-12-10 01:40:18 CST). State dir `/home/stocks/state` preserved (contains `agency.json`, `slack-C0CPDV16MAT.json`, etc.).
- Task count after restart (authenticated API): `5778` (>= before sample; Harbor autonomy continues to add tasks).

## Verification
- Harbor ecosystem status (authenticated, 9013): `slack.running=true`, `slack.lastError=null`, `started=true`, `lastPollAt` advancing, `stats.polls` increasing, `stats.failures=0` (observed polls 8→52 after restart).
- Harbor daily standup for 2026-12-10 was missing (`hasStandup(2026-12-10)=false` on Harbor). Triggered the normal Harbor standup post once (same bridge/channel/format as Harbor's daily standup). Slack post result: `ok=true`, `ts=1796838285.811599`, channel `#harbor` (`C0CPDV16MAT`).
- `#harbor` message (ts `1796838285.811599`, bot): ":clipboard: *Daily standup 2026-12-10*" / "done: 46 · in progress: 4 · blockers: 0" (full per-role lines posted in channel; text verified via Slack conversations.history).
- Harbor API healthy: `GET http://127.0.0.1:9013/api/agency/state` returns HTTP 200 (401 without auth, as expected).
- Foundry unchanged: pid `575689`, started Tue Dec 8 09:39:18 2026, port 9012 alive.
- Opencode server unchanged: pid `1729762`, started Wed Dec 9 22:04:42 2026, port 4099.
- Shared config unchanged: `/home/opencode/.config/opencode/opencode.jsonc` sha256 `aa23a30e67ce3f1a2ef2944e95d87e422302ddb84969b0238bf398122ff9b0d3` (not modified by this task).

## Rollback
- Revert Harbor code commit `a739ebe` in `/home/stocks/virtual-office` (`git revert a739ebe` or restore previous `slack-bridge.js`), then restart Harbor (SIGTERM pid, start with same PORT/HOST/node/cwd). State dir `/home/stocks/state` must remain intact. No config changes to roll back.

## Notes / constraints
- No secret values recorded in this doc, task, or code. No extra test/spam Slack messages; the only Slack post caused by this task was Harbor's normal daily standup for 2026-12-10.
- Did not touch Foundry (575689/9012), opencode server (1729762/4099), or `/home/opencode/.config/opencode/opencode.jsonc`.
