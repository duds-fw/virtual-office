# Slack + Trello collaboration setup for OpenCode agents

Goal: let office agents communicate via Slack and track tasks in Trello,
while keeping Telegram as the owner's channel.

## 1. Slack (via helper script — no MCP server)

The Slack MCP server requires many scopes and often fails to boot. Instead,
office agents use `tools/slack.js`, which calls the Slack Web API directly
with a bot token. Only `channels:read` + `chat:write` (+ history) are needed;
no `mpim:*` scopes.

1. Go to https://api.slack.com/apps -> "Create New App" -> "From scratch".
2. Name it (e.g. "Office Agents") and pick your workspace.
3. Left menu "OAuth & Permissions" -> Scopes -> Bot Token Scopes, add:
   - channels:history, channels:read, chat:write, users:read
   - (optional) groups:read, groups:history (for private channels)
4. "Install to Workspace" -> copy the "Bot User OAuth Token" (starts with xoxb-).
5. Invite the bot to the channels agents should use: /invite @Office Agents
   (e.g. #foundry, #harbor).
6. Put the token in opencode.jsonc under mcp.servers.slack.environment
   (SLACK_MCP_XOXB_TOKEN) — the helper reads it from there.
7. Verify: `node tools/slack.js channels` and `node tools/slack.js post foundry "hello"`

For search across messages, use a User token (xoxp-) instead of a bot token.

## 2. Create Trello API credentials

1. Open https://trello.com/app-key (must be logged in). Copy the **Key** (32 hex chars).
2. Generate a token by opening this URL in your browser (replace YOUR_KEY with the key from step 1):
   https://trello.com/1/authorize?expiration=never&name=OpenCode+Office+Agents&scope=read,write&response_type=token&key=YOUR_KEY
3. Click **Allow**. The page that loads shows your **Token** (a long string). Copy it.
4. Create a board for office tasks (or reuse an existing one). Note its short link.

## 3. Wire credentials into OpenCode

Run (from /home/opencode):

    ./tools/setup_collab_channels.sh <SLACK_TOKEN> <TRELLO_API_KEY> <TRELLO_API_TOKEN>

This updates ~/.config/opencode/opencode.jsonc:
- enables the `slack` and `trello` MCP servers
- stores credentials in each server's `environment` block (mode 0600 via config file)

## 4. Reload

    sudo systemctl restart opencode-server.service

## 5. Verify

In an OpenCode session, ask an agent:
- "List Slack channels" (should call slack channels_list)
- "List my Trello boards" (should call trello tools)

## Notes

- Telegram remains the owner channel (state/client.json). Agents do not post
  to Telegram; they use Slack for agent-to-agent and office-to-office comms.
- Full replacement of the office's internal board/comms with Trello/Slack is
  a larger project tracked separately; this setup enables the tools first.
- Credentials live in opencode.jsonc (0600). Never commit them.
