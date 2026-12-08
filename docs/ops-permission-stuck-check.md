# Permission Stuck Check

## Problem

A tool whose permission evaluates to `ask` makes the opencode server publish
`permission.asked` and wait indefinitely for a client reply. With no browser
connected, nothing replies and the session hangs silently. Permissions are now
auto-allowed in config, but this check detects a session still stuck on a
pending permission with no client.

## What it detects

Queries the opencode server (default `http://127.0.0.1:4099`) read-only and
looks for sessions in a pending-permission / ask state. For each, it records
the session id, permission details, and `clientAttached` (`true`, `false`, or
`unknown` when the API does not expose client attachment). A finding is
reported for every pending permission; those with `clientAttached !== true`
count as stuck.

Endpoints tried (GET, best-effort): `/session/status`, `/permission`, `/session`
(and per-session fallback). Unavailable or non-JSON endpoints are recorded as
`endpoint_unavailable` and do not crash the check.

## Usage

    node tools/permission_stuck_check.js [--url http://127.0.0.1:4099] [--json]

- `--url`  opencode server base URL (default `http://127.0.0.1:4099`).
- `--json` print a JSON summary instead of human-readable lines.

## Exit codes

- `0` no pending/stuck permission findings.
- `2` one or more pending/stuck permission findings detected.
- `1` usage error or internal error.

JSON summary fields: `ok`, `url`, `checkedAt`, `sessionsChecked`,
`pendingPermissions`, `stuck`, `findings`, `errors`.

## Limitations

- Endpoint availability varies by opencode version; missing endpoints are
  reported, not fatal.
- `clientAttached` is often `unknown` because the API may not expose client
  attachment; in that case every pending permission is treated as stuck.
- Read-only: no signals, no restarts, no state changes. Safe to run against
  the live server (pid 771209).

## Safety

Do not kill or restart pid 771209. This script performs GETs only. Permissions
are auto-allowed now, so no approval prompt is expected; a finding indicates a
regression or a pre-auto-allow session.
