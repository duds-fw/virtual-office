#!/usr/bin/env bash
# Copy the office engine to a second site.
#
# The second site runs the same code as the tech office with its own root,
# state and credentials. What makes it a *different company* is its site
# profile (site.json) and its own documents — those belong to the site and
# must never be overwritten by a code sync.
#
# The code is identical by design; the identity is data.
set -euo pipefail

SOURCE="${1:?usage: sync-site.sh <source-root> <target-root>}"
TARGET="${2:?usage: sync-site.sh <source-root> <target-root>}"

if [ ! -d "$SOURCE" ] || [ ! -d "$TARGET" ]; then
  echo "usage: sync-site.sh <source-root> <target-root>" >&2
  exit 2
fi

# What belongs to the site, not to the code:
#   state/      the server owns it and rewrites it on every tick
#   .git/       the site's own history
#   site.json   the site's identity: name, trade, roster
#   docs/       the site's own documents and analysis
#   prompt/     the site's mission
#   node_modules/
rsync -a \
  --exclude='/state' \
  --exclude='/.git' \
  --exclude='/site.json' \
  --exclude='/docs' \
  --exclude='/prompt' \
  --exclude='/node_modules' \
  "$SOURCE"/ "$TARGET"/

echo "synced $SOURCE -> $TARGET"
echo "site-owned files left untouched: site.json, docs/, prompt/, state/"
