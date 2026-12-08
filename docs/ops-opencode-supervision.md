# Opencode Server Supervision

## Problem

The opencode server runs as a hand-started process with no supervisor. If it
dies there is no automatic restart and no resource cap; a crash leaves the
owner session and all MCP children orphaned. A unit file exists but is not
wired to the running server.

## Evidence

- Live server: pid 771209, `/root/.opencode/bin/opencode serve --service`,
  bound 127.0.0.1:4099, started by hand (not managed by systemd).
- Unit file: `/etc/systemd/system/opencode-server.service` (rewritten; backup
  at `/tmp/opencode/backup-unit/opencode-server.service.orig`, 348B).
- systemctl show (key settings): ExecStartPre port-4099 guard
  (`ss -ltn | grep -q "127.0.0.1:4099"` then refuse), ExecStart=
  `/usr/local/bin/opencode-server-start.sh`, KillMode=control-group,
  TimeoutStopUSec=1min, MemoryHigh=2147483648 (2G), MemoryMax=2936012800
  (~2.8G), UnitFileState=disabled, ActiveState=failed, SubState=failed.
- systemd-analyze verify passes on the rewritten unit (reported by prior
  session).
- Unit is intentionally left DISABLED so it cannot conflict with the live
  hand-started server on 4099.

## What was changed (unit)

- Unit rewritten to supervise the canonical start script
  `/usr/local/bin/opencode-server-start.sh`.
- Added ExecStartPre guard that refuses to start if 127.0.0.1:4099 is already
  bound (prevents double-bind against the live server).
- KillMode=control-group so the whole cgroup (server + MCP children) stops
  together on stop.
- MemoryHigh=2G / MemoryMax=~2.8G resource caps.
- TimeoutStopUSec=1min graceful stop window.
- Unit left disabled (UnitFileState=disabled); ActiveState=failed reflects a
  prior failed attempt, not the current live server.

## Why it stays manual now

The owner session is live on pid 771209 / 127.0.0.1:4099. Enabling or
starting the unit now would either be refused by the port guard or fight the
live server for 4099, orphaning MCP children and dropping the session. Keep
manual until a safe window where 771209 is no longer the live owner session
and no port conflict exists.

## How to adopt at a safe window

DO NOT RUN while owner session live.

```
systemctl daemon-reload
systemctl enable --now opencode-server.service
systemctl status opencode-server.service
```

Pre-checks before running (must all hold):

```
! ss -ltn | grep -q '127.0.0.1:4099'   # port free
! kill -0 771209                         # pid 771209 gone
```

## Verification

- `systemctl is-active opencode-server.service` (expect active after adopt).
- `systemctl is-enabled opencode-server.service` (expect enabled).
- `ss -ltn | grep 127.0.0.1:4099` (expect the supervised process).
- `systemd-analyze verify /etc/systemd/system/opencode-server.service` (expect
  no errors).

## Reversibility

- Restore original unit: `cp /tmp/opencode/backup-unit/opencode-server.service.orig /etc/systemd/system/opencode-server.service && systemctl daemon-reload`.
- Disable without removing: `systemctl disable --now opencode-server.service`.
- Canonical start remains `/usr/local/bin/opencode-server-start.sh`; manual
  start path is unchanged, so rollback leaves the original workflow intact.

No restart performed. No changes to live server pid 771209.
