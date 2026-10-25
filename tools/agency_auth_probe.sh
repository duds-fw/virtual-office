#!/usr/bin/env bash
# agency_auth_probe.sh — proves the office's API trust boundary holds.
#
#   ./tools/agency_auth_probe.sh
#
# One line per check, non-zero exit if any check fails. The owner secret is
# read from ~/.config/virtual-office/owner.secret (AGENCY_OWNER_SECRET
# overrides that path) and is never printed.
set -uo pipefail

BASE="${OFFICE_URL:-http://127.0.0.1:9012}"
OWNER_SECRET=""

failures=0
pass() { echo "PASS  $1"; }
fail() { echo "FAIL  $1: $2"; failures=$((failures + 1)); }

# Resolve the owner secret without echoing it. AGENCY_OWNER_SECRET may point
# at a file or hold the secret itself.
if [ -n "${AGENCY_OWNER_SECRET:-}" ]; then
  if [ -f "$AGENCY_OWNER_SECRET" ]; then
    OWNER_SECRET="$(cat "$AGENCY_OWNER_SECRET" 2>/dev/null || true)"
  else
    OWNER_SECRET="$AGENCY_OWNER_SECRET"
  fi
elif [ -f "$HOME/.config/virtual-office/owner.secret" ]; then
  OWNER_SECRET="$(cat "$HOME/.config/virtual-office/owner.secret" 2>/dev/null || true)"
fi

if [ -z "$OWNER_SECRET" ]; then
  echo "owner credential missing: run  node tools/agency_credentials.js provision owner  (or rotate owner if it already exists)" >&2
  exit 2
fi

BODY="$(mktemp)"
HDR="$(mktemp)"
trap 'rm -f "$BODY" "$HDR"' EXIT

# req <method> <path> [curl args...] -> prints the status code
req() {
  local method="$1" path="$2"
  shift 2
  curl -s -m 20 -o "$BODY" -D "$HDR" -w '%{http_code}' -X "$method" "$BASE$path" "$@"
}

AUTH=(-H "X-Agency-Token: owner.$OWNER_SECRET")

# Is the office even up?
code="$(req GET /)"
if [ "$code" = "000" ]; then
  echo "office not reachable at $BASE" >&2
  exit 2
fi

# (a) an unauthenticated write is refused, and it creates nothing.
code="$(req POST /api/agency/task -H 'Content-Type: application/json' -d '{"title":"pwn"}')"
if [ "$code" = "401" ] && grep -q '"code":"unauthorized"' "$BODY"; then
  pass "a  unauthenticated write is refused (401 unauthorized)"
else
  fail "a  unauthenticated write is refused" "expected 401 unauthorized, got $code"
fi

code="$(req GET /api/agency/state "${AUTH[@]}")"
if [ "$code" = "200" ] && ! grep -q '"pwn"' "$BODY"; then
  pass "a2 the refused write created no task"
else
  fail "a2 the refused write created no task" "expected 200 and no 'pwn' task, got $code"
fi

# (b) a wrong token is refused and never falls back to the cookie.
code="$(req POST /api/agency/task -H 'Content-Type: application/json' -H 'X-Agency-Token: owner.not-the-secret' -d '{"title":"pwn2"}')"
if [ "$code" = "401" ] && grep -q '"code":"invalid_token"' "$BODY"; then
  pass "b  a wrong token is refused (401 invalid_token)"
else
  fail "b  a wrong token is refused" "expected 401 invalid_token, got $code"
fi

# (c) an unauthenticated read is refused.
code="$(req GET /api/agency/state)"
if [ "$code" = "401" ]; then
  pass "c  an unauthenticated read is refused (401)"
else
  fail "c  an unauthenticated read is refused" "expected 401, got $code"
fi

# (d) the owner token reads the board.
code="$(req GET /api/agency/state "${AUTH[@]}")"
if [ "$code" = "200" ]; then
  pass "d  the owner token reads the board (200)"
else
  fail "d  the owner token reads the board" "expected 200, got $code"
fi

# (e) a browser from a foreign origin is refused before the credential check,
#     and no CORS allow header comes back.
code="$(req POST /api/agency/task -H 'Content-Type: application/json' -H 'Origin: http://evil.example' -d '{"title":"pwn3"}')"
if [ "$code" = "403" ] && grep -qi '"code":"origin_not_allowed"' "$BODY" && ! grep -qi '^access-control-allow-origin' "$HDR"; then
  pass "e  a cross-origin write is refused (403 origin_not_allowed, no CORS header)"
else
  fail "e  a cross-origin write is refused" "expected 403 origin_not_allowed without a CORS header, got $code"
fi

# (f) a page load that proves the owner credential mints a console session.
code="$(req GET / "${AUTH[@]}")"
if [ "$code" = "200" ] &&
   grep -qi '^set-cookie:.*agency_console=' "$HDR" &&
   grep -qi 'httponly' "$HDR" &&
   grep -qi 'samesite=strict' "$HDR"; then
  pass "f  the page load with the owner credential mints a console session (HttpOnly, SameSite=Strict)"
else
  fail "f  the page load with the owner credential mints a console session" "expected 200 with an agency_console cookie, got $code"
fi

# (g) an anonymous page load must not become owner authority: the office is
#     reachable from the internet through the tunnel, so no session may be
#     minted without the owner credential.
code="$(req GET /)"
if [ "$code" = "200" ] && ! grep -qi '^set-cookie:.*agency_console=' "$HDR"; then
  pass "g  an anonymous page load mints no console session (no owner authority from the internet)"
else
  fail "g  an anonymous page load mints no console session" "expected 200 without an agency_console cookie, got $code"
fi

if [ "$failures" -gt 0 ]; then
  echo "$failures check(s) failed"
  exit 1
fi

echo "all checks passed"
exit 0
