#!/usr/bin/env bash
# Connect OpenCode agents to Slack (communication) and Trello (tasks).
#
#   ./tools/setup_collab_channels.sh <SLACK_TOKEN> <TRELLO_API_KEY> <TRELLO_API_TOKEN>
#
# Slack token: xoxb-... (bot) or xoxp-... (user). Bot tokens can post to
# invited channels but cannot search; user tokens can search.
# Trello key+token: https://trello.com/power-ups/admin -> create API key,
# then generate a token for your account.
set -euo pipefail

CONFIG="${OPENCODE_CONFIG:-/home/opencode/.config/opencode/opencode.jsonc}"
SLACK_TOKEN="${1:-}"
TRELLO_KEY="${2:-}"
TRELLO_TOKEN="${3:-}"

if [ -z "$SLACK_TOKEN" ] || [ -z "$TRELLO_KEY" ] || [ -z "$TRELLO_TOKEN" ]; then
  echo "usage: $0 <SLACK_TOKEN> <TRELLO_API_KEY> <TRELLO_API_TOKEN>" >&2
  exit 2
fi

python3 - "$CONFIG" "$SLACK_TOKEN" "$TRELLO_KEY" "$TRELLO_TOKEN" <<'PY'
import json, sys
config, slack, tkey, ttoken = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
d = json.load(open(config))
servers = d.setdefault('mcp', {}).setdefault('servers', {})

# Slack
slack_env = {}
if slack.startswith('xoxp-'):
    slack_env['SLACK_MCP_XOXP_TOKEN'] = slack
elif slack.startswith('xoxb-'):
    slack_env['SLACK_MCP_XOXB_TOKEN'] = slack
else:
    # treat as browser token pair not supported; assume xoxb
    slack_env['SLACK_MCP_XOXB_TOKEN'] = slack
slack_env['SLACK_MCP_ADD_MESSAGE_TOOL'] = 'true'
slack_env['SLACK_MCP_REACTION_TOOL'] = 'true'
servers['slack'] = {
    "type": "local",
    "command": ["npx", "-y", "slack-mcp-server"],
    "disabled": True,
    "environment": slack_env,
}

# Trello
servers['trello'] = {
    "type": "local",
    "command": ["npx", "-y", "trello-mcp-server"],
    "disabled": False,
    "environment": {
        "TRELLO_API_KEY": tkey,
        "TRELLO_API_TOKEN": ttoken,
    },
}

with open(config, 'w') as f:
    json.dump(d, f, indent=2)
    f.write('\n')
print("config updated:", config)
PY

echo
echo "Done. Restart the OpenCode server so MCP servers reload:"
echo "  sudo systemctl restart opencode-server.service"
echo
echo "Then verify in OpenCode: ask an agent to list Slack channels / Trello boards."