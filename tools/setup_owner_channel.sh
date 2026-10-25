#!/usr/bin/env bash
# Connect the Virtual Office owner channel to Telegram.
#
#   ./tools/setup_owner_channel.sh <BOT_TOKEN> [REPORT_HOUR] [CONFIRM_CODE]
#
# Get the token from @BotFather in Telegram: /newbot -> copy the token.
# The bot must be able to message you, so send it /start once after setup.
#
# The office API needs a credential: the owner token from
# ~/.config/virtual-office/owner.secret (AGENCY_OWNER_SECRET overrides it).
# A change to the bot token also needs the one-time confirmation code the
# office prints on its own console — pass it as the third argument.
set -euo pipefail

BASE="${OFFICE_URL:-http://127.0.0.1:9012}"
TOKEN="${1:-}"
REPORT_HOUR="${2:-}"
CONFIRM_CODE="${3:-}"

if [ -z "$TOKEN" ]; then
  echo "usage: $0 <BOT_TOKEN> [REPORT_HOUR] [CONFIRM_CODE]" >&2
  echo "  BOT_TOKEN    from @BotFather" >&2
  echo "  REPORT_HOUR  local hour for the daily report (0-23, default 8)" >&2
  echo "  CONFIRM_CODE re-pair code printed by the office (only needed on a re-pair)" >&2
  exit 2
fi

# The owner credential. Never printed.
OWNER_SECRET=""
if [ -n "${AGENCY_OWNER_SECRET:-}" ]; then
  if [ -f "$AGENCY_OWNER_SECRET" ]; then
    OWNER_SECRET="$(cat "$AGENCY_OWNER_SECRET")"
  else
    OWNER_SECRET="$AGENCY_OWNER_SECRET"
  fi
elif [ -f "$HOME/.config/virtual-office/owner.secret" ]; then
  OWNER_SECRET="$(cat "$HOME/.config/virtual-office/owner.secret")"
fi

if [ -z "$OWNER_SECRET" ]; then
  echo "owner credential missing: run  node tools/agency_credentials.js provision owner" >&2
  exit 2
fi

BODY="{\"botToken\":\"$TOKEN\""
if [ -n "$REPORT_HOUR" ]; then
  BODY="$BODY,\"reportHour\":$REPORT_HOUR"
fi
if [ -n "$CONFIRM_CODE" ]; then
  BODY="$BODY,\"confirmRePair\":\"$CONFIRM_CODE\""
fi
BODY="$BODY}"

echo "-> verifying token with Telegram"
RESP=$(curl -s -m 30 -X POST "$BASE/api/client/setup" \
  -H 'Content-Type: application/json' \
  -H "X-Agency-Token: owner.$OWNER_SECRET" \
  -d "$BODY")

echo "$RESP" | python3 -c '
import sys, json
d = json.load(sys.stdin)
if not d.get("ok"):
    err = d.get("error", d)
    if isinstance(err, dict):
        code = err.get("code", "")
        if code == "re_pair_confirmation_required":
            print("FAILED: the office wants a re-pair confirmation code.")
            print("       It printed one on its own console - copy it and re-run this")
            print("       command with it as the third argument.")
            sys.exit(1)
        print("FAILED:", code, "-", err.get("message", ""))
    else:
        print("FAILED:", err)
    sys.exit(1)
bot = d.get("bot") or {}
print("  connected as @%s (%s)" % (bot.get("username"), bot.get("botName")))
print("  bot token stored in state/client.json (0600)")
print()
print("NEXT: open Telegram and send /start to your bot.")
print("      The office will capture your chat id and start sending:")
print("        /status      project status now")
print("        /decisions   decisions waiting on you")
print("        /decide <id> <option>")
print("        /token       token budget per role")
'

echo
echo "-> channel state"
curl -s -m 15 "$BASE/api/client/status" \
  -H "X-Agency-Token: owner.$OWNER_SECRET" | python3 -c '
import sys, json
d = json.load(sys.stdin)
print("  configured:", d.get("configured"))
print("  chatId:    ", d.get("chatId") or "(waiting for you to send /start)")
print("  report at: ", d.get("reportHour"), ":00 local, enabled:", d.get("reportsEnabled"))
'
