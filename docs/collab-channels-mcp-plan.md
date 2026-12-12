<!-- office:board-history-record -->
# Collab Channels (Slack + Trello) — Planning Deliverable

**Task:** `task_dm43sf` — Enable Slack and Trello as agent collaboration channels (MCP setup)  
**Phase:** Planning (Phase 1 done; Phase 2 pending)  
**Date:** 2026-12-06  
**Sources:** `docs/collab-channels-setup.md`, `tools/slack.js`, `tools/setup_collab_channels.sh`, `collab-notify.js`

## 1. Goal and scope

- **Goal:** Enable Slack and Trello as agent-to-agent / office-to-office collaboration channels so office roles can coordinate work and mirror task status externally.
- **In scope:** Slack posting/reading via `tools/slack.js` helper; Trello task tracking via Trello MCP server; wiring `collab-notify.js` into office task transitions.
- **Out of scope:** Replacing the office's internal board/API (`/api/agency/*`) or internal comms with Trello/Slack; any agent posting to Telegram.
- **Telegram boundary (hard):** Telegram remains the **owner-only** channel (`state/client.json`). Agents do not post to Telegram; they use Slack for agent/office comms. Owner notifications continue via existing owner channel only.
- **Phase status:**
  - **Phase 1 (done):** `tools/setup_collab_channels.sh`, `docs/collab-channels-setup.md`, `tools/slack.js`, `collab-notify.js` exist and define the integration shape.
  - **Phase 2 (pending):** Wire office internals to call `collab-notify` on task transitions; confirm channel/board conventions; operational enablement with real credentials.

## 2. Current state (factual)

| Artifact | State |
|---|---|
| `tools/slack.js` | Node helper calling Slack Web API directly (no Slack MCP runtime dependency). Reads token from `~/.config/opencode/opencode.jsonc` (`mcp.servers.slack.environment.SLACK_MCP_XOXB_TOKEN` or `SLACK_MCP_XOXP_TOKEN`). Commands: `channels`, `history <ch> [limit]`, `replies <ch> <ts>`, `post <ch> <text...> [--thread <ts>] [--as <role>]`. Resolves `#name` to channel ID via `conversations.list`. Role identity map supports `--as <role>` (requires `chat:write.customize` to render). |
| `tools/setup_collab_channels.sh` | Takes `<SLACK_TOKEN> <TRELLO_API_KEY> <TRELLO_API_TOKEN>`; updates `opencode.jsonc` (default `~/.config/opencode/opencode.jsonc`). Writes `mcp.servers.slack` as **local** `npx -y slack-mcp-server` but `"disabled": true` with env (`SLACK_MCP_XOXB_TOKEN`/`SLACK_MCP_XOXP_TOKEN`, `SLACK_MCP_ADD_MESSAGE_TOOL=true`, `SLACK_MCP_REACTION_TOOL=true`). Writes `mcp.servers.trello` as local `npx -y trello-mcp-server`, `"disabled": false`, env `TRELLO_API_KEY`/`TRELLO_API_TOKEN`. |
| `collab-notify.js` | Fire-and-forget side effect module (`notifyTaskStatus(task, status, who)`). Never throws; logs failures. Reads creds from `opencode.jsonc`. Posts Slack message to `#alerts` on `blocked`, else `task.slackChannel` or `#harbor`/`#foundry` (heuristic: title/description/projectId contains "harbor"). Moves linked Trello card (`task.trelloCardId`/`task.trelloBoardId`) to list by status (`ready/backlog/blocked -> To Do`, `in_progress -> In Progress`, `done/cancelled -> Done`) and comments `status -> <list>`. |
| `docs/collab-channels-setup.md` | Operator guide for Slack app/token, Trello key/token, running setup script, restart, verify. Notes Slack MCP fails to boot / scope-heavy; helper preferred. |
| Credentials / config | Not in repo. Expected in `~/.config/opencode/opencode.jsonc` (mode 0600). `state/client.json` remains Telegram owner channel config — untouched. |

**Notable current decision (confirm):** Slack MCP server entry is written but disabled (`disabled: true`); `slack.js` is the active integration path. This avoids MCP boot/scope issues (`mpim:*`) and keeps required bot scopes minimal.

## 3. Enablement steps (ordered, operator)

Prereq: owner provides secrets out-of-band (never commit). Work dir: `/home/opencode`.

1. **Create Slack app + bot token**
   - https://api.slack.com/apps → Create New App → From scratch → pick workspace.
   - OAuth & Permissions → Bot Token Scopes: `channels:history`, `channels:read`, `chat:write`, `users:read`. Optional: `groups:read`, `groups:history` (private channels). (Optional later: `chat:write.customize` for `--as` identity rendering.)
   - Install to Workspace → copy Bot User OAuth Token (`xoxb-...`).
   - In Slack, invite bot to agent channels: `/invite @Office Agents` in `#foundry`, `#harbor` (and `#alerts` if used for blockers).
2. **Create Trello credentials**
   - Logged in: https://trello.com/app-key → copy Key (32 hex chars).
   - Open: `https://trello.com/1/authorize?expiration=never&name=OpenCode+Office+Agents&scope=read,write&response_type=token&key=<YOUR_KEY>` → Allow → copy Token.
   - Confirm target board exists and has lists named exactly `To Do`, `In Progress`, `Done` (matches `collab-notify.js` mapping).
3. **Wire credentials into OpenCode config**
   - Run: `./tools/setup_collab_channels.sh <SLACK_XOXB_TOKEN> <TRELLO_API_KEY> <TRELLO_API_TOKEN>`
   - Confirm config updated: `~/.config/opencode/opencode.jsonc` contains `mcp.servers.slack` (disabled) and `mcp.servers.trello` (enabled) with env values; file permissions remain restrictive (`chmod 600 ~/.config/opencode/opencode.jsonc` if needed).
4. **Reload OpenCode server (MCP reload)**
   - Run: `sudo systemctl restart opencode-server.service`
   - (Do not restart mid-flight agent work without warning; per office rules, announce before restart.)
5. **Verify Slack helper path (primary)**
   - `node tools/slack.js channels` → prints `<id>\t#name` list (proves token + scopes + channel visibility).
   - `node tools/slack.js post foundry "collab channel verify (task_dm43sf)"` → prints `posted ts=... channel=...`.
   - Optional: `node tools/slack.js history foundry 5`.
6. **Verify Trello MCP path**
   - In an OpenCode session: ask agent to "List my Trello boards" (Trello MCP tool) and confirm target board is visible.
   - If MCP tool listing unavailable, sanity-check via API with curl only outside repo logs (do not record secrets): `curl -s "https://api.trello.com/1/members/me/boards?key=$TRELLO_KEY&token=$TRELLO_TOKEN" | python3 -c "import sys,json; print([b['name'] for b in json.load(sys.stdin)])"` (operator local shell; never commit output containing URLs with secrets).
7. **Record enablement evidence** (no secrets) in task deliverable: command names run, pass/fail, channel names/IDs redacted as needed.

## 4. Phase 2 wiring plan (office internals)

**Principle:** Internal office board/API remains source of truth. Slack/Trello are mirrors/notifications; failures must not block task transitions (matches `collab-notify.js` best-effort design).

1. **Integration point (single owner):** call `notifyTaskStatus(task, status, who)` from the task-status transition path in the office server/agency layer (the code path behind `POST /api/agency/task/:id/status`) *after* the in-memory transition succeeds. Do not duplicate calls in role prompts/tools.
2. **Event mapping (when to post):**
   - `in_progress` (task start/claimed): post to project channel (`#foundry` or `#harbor` per task routing) — "started".
   - `blocked`: post to `#alerts` (collab-notify already routes) and include blocker context in message; also move Trello card to `To Do` (current mapping) — confirm with owner whether blocked should map to a dedicated Trello list.
   - `ready` / review handoff: post status change to project channel; (if a distinct "review" status is added later, map explicitly; current model uses statuses ready/in_progress/done/blocked/cancelled).
   - `done` / `cancelled`: post completion to project channel; move Trello card to `Done`.
3. **Channel routing rules:**
   - Default: `#foundry`. `#harbor` when task title/description/projectId contains "harbor" (`isHarbor`).
   - Override: set `task.slackChannel` when a task must target a specific channel.
   - Blockers always go to `#alerts` (operational visibility).
   - Keep role identity via `task.role` -> `ROLE_IDENTITY` (`--as` equivalent / payload username+icon_emoji); requires `chat:write.customize` scope to display.
4. **Trello mapping rules:**
   - Only act when task has `task.trelloCardId` and `task.trelloBoardId` (opt-in per task/project).
   - Status -> list: `ready/backlog/blocked -> To Do`, `in_progress -> In Progress`, `done/cancelled -> Done` (as coded). Ensure board lists exist with these exact names.
   - On creation/linking (future small extension, not required for enablement): store Trello card/board IDs on task record; post Slack thread/message with card link.
5. **Guardrails:**
   - No credentials in repo, logs, or task comments; redact tokens.
   - No Telegram posts from agents; `collab-notify.js` must not call Telegram client.
   - No replacement of internal board; Trello is a mirror. Internal API remains authoritative.
   - Side effects must be async/non-blocking and failure-tolerant (already satisfied).
6. **Owner decisions required before Phase 2 code merge:** confirm Slack MCP stays disabled (helper-only) vs. enable MCP; confirm `#alerts` channel name and blocked Trello list; confirm whether `chat:write.customize` scope should be added.

## 5. Acceptance criteria (testable)

- [ ] `node tools/slack.js channels` exits 0 and lists channels (includes `#foundry` / `#harbor`) using configured token.
- [ ] `node tools/slack.js post foundry "test <task_dm43sf>"` exits 0 and returns `posted ts=... channel=...`; message visible in Slack.
- [ ] `node tools/slack.js history foundry 5` exits 0 and returns recent messages (read scope verified).
- [ ] Trello MCP (enabled) can list boards and the target board is returned; board contains `To Do`, `In Progress`, `Done` lists.
- [ ] With a task carrying `trelloCardId`+`trelloBoardId`, `notifyTaskStatus(task,'in_progress','tester')` moves card to `In Progress` and posts a status comment (manual/local invocation evidence acceptable).
- [ ] `notifyTaskStatus` posts to `#foundry` by default, `#harbor` for harbor-tagged task, and `#alerts` for `blocked` status.
- [ ] No credentials committed: `git status` clean of secrets; `opencode.jsonc`/token values not added to repo; no tokens in docs.
- [ ] Telegram remains owner-only: no code path posts agent task updates to Telegram (`state/client.json` channel unchanged).
- [ ] Docs updated to reflect actual enabled path (helper vs MCP) and verification evidence recorded.

## 6. Risks / decisions

| Risk / decision | Impact | Mitigation / owner action |
|---|---|---|
| Owner must provide Slack bot token + Trello key/token | Cannot enable/verify without secrets | Owner supplies out-of-band; store only in `~/.config/opencode/opencode.jsonc` (0600). |
| Slack MCP server disabled in favor of `slack.js` helper | Two Slack integration representations exist (MCP config entry disabled; helper active) | **Confirm intended.** Recommended: keep MCP disabled, use `slack.js` as canonical path; document as such. Remove/enable MCP only by explicit decision. |
| Missing Slack scopes / bot not invited to channel | `channels`/`post` fails (`not_in_channel`, `missing_scope`) | Follow scope list; invite bot to `#foundry`, `#harbor`, `#alerts`; verify with `slack.js channels`. |
| `chat:write.customize` not granted | `--as <role>` identity may not render | Accept default bot identity for v1 or add scope and reinstall app. |
| Trello list names differ from mapping | Card move silently no-ops (list not found) | Standardize board lists to `To Do`, `In Progress`, `Done` or update mapping deliberately. |
| Blocked status maps to Trello `To Do` (not a Blocked list) | Blocked work may look like backlog in Trello | Owner/product decision: add `Blocked` Trello list + mapping in Phase 2. |
| Scope creep into replacing internal board/comms | Large architectural change, risk to source-of-truth | Explicitly out of scope; Trello/Slack are mirrors/notifications only. |
| Service restart interrupts running agents | Dropped in-flight work | Announce before `systemctl restart opencode-server.service`; run at safe boundary. |
| Secret leakage in logs/commits | Credential compromise | Never print tokens; do not commit `opencode.jsonc`; keep config 0600; rotate if exposed. |
