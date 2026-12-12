<!-- office:board-history-record -->
# Opencode Server Supervision (systemd) — task_3c9cmf

## Status (2026-12-09, verified)

- Live server: **pid 1729762** (`/root/.opencode/bin/opencode serve --service`), ppid 1, cwd `/root`, listening `127.0.0.1:4099`, started Wed Dec 9 22:04:42 2026 (hand-started, unmanaged). **Not stopped, not signalled.**
- Unit: `/etc/systemd/system/opencode-server.service` — **enabled**, `ActiveState=inactive`, `is-failed` reports `inactive` (the prior `failed/timeout` from 2026-12-06 was cleared with `systemctl reset-failed`).
- `systemd-analyze verify /etc/systemd/system/opencode-server.service` exits 0 (no errors for this unit; a warning emitted is from unrelated `tat_agent.service`).
- Port guard: ExecStartPre refuses start when `127.0.0.1:4099` is already bound, so the unit cannot conflict with the live server.
- Foundry 9012: HTTP 200. Harbor 9013: HTTP 200 (verified after unit changes).

## Why the unit was failed

`systemctl status` showed `failed (Result: timeout)` since 2026-12-06 16:14:15 CST: the stop hit `TimeoutStopSec` before the cgroup (server + MCP children) exited and was SIGKILLed (`code=killed, status=9/KILL`, memory peak ~2.8G). The unit was also `disabled`. Root cause of the leak pressure: long-lived unmanaged server accumulates MCP children (42 leaked / 924 MB on the previous generation pid 771209; restart to 1729762 cleared them). The rewritten unit bounds this (MemoryHigh/MemoryMax + KillMode=control-group + TimeoutStopSec=60).

## Unit (matches live runtime)

Evidence (`systemctl cat opencode-server.service`):

```
# /etc/systemd/system/opencode-server.service
[Unit]
Description=OpenCode server (agent host, port 4099)
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/root
Environment=XDG_CONFIG_HOME=/home/opencode/.config
EnvironmentFile=/etc/opencode-server.env
# Never start on top of a live server: the owner's session holds 4099.
# Refusing here avoids a bind conflict or orphaning the live process.
ExecStartPre=/bin/bash -c 'if ss -ltn | grep -q "127.0.0.1:4099"; then echo "opencode-server: 127.0.0.1:4099 already bound; refusing to start"; exit 1; fi'
ExecStart=/root/.opencode/bin/opencode serve --service
Restart=always
RestartSec=5
# Bound MCP-child leak so a runaway session cannot take the host down.
MemoryHigh=2G
MemoryMax=2800M
# Reap the whole control group (server + MCP children) on stop.
KillMode=control-group
TimeoutStopSec=60
SendSIGKILL=yes

[Install]
WantedBy=multi-user.target
```

Matches live runtime: binary `/root/.opencode/bin/opencode`, args `serve --service`, cwd `/root`, `XDG_CONFIG_HOME=/home/opencode/.config`, port 4099 (guarded). No conflict with proxy on 4096.

## Secrets / EnvironmentFile

- Credentials are read from root-owned `/etc/opencode-server.env` (mode `0600`, `root:root`), referenced via `EnvironmentFile=`. The unit contains **no secret value**. The env file holds `OPENCODE_SERVER_USERNAME` and `OPENCODE_SERVER_PASSWORD` only (values sourced from the operator's `/root/.bashrc`, not recorded here).
- Original unit backup: `/tmp/opencode/backup-unit/opencode-server.service.orig` (348B).

## Cutover (run ONLY in a safe window with NO live owner session)

Preconditions (all must hold before starting the unit):

```sh
# 1) no live owner session attached to the opencode server
# 2) port free
ss -ltn | grep '127.0.0.1:4099' || echo "port free"
# 3) the old hand-started process is gone
! kill -0 1729762 2>/dev/null && echo "1729762 gone"
```

Cutover commands:

```sh
sudo systemctl daemon-reload
sudo systemctl start opencode-server.service
sudo systemctl status opencode-server.service --no-pager
sudo ss -ltnp | grep 127.0.0.1:4099
curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:9012/   # Foundry still 200
curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:9013/   # Harbor still 200
```

Do **NOT** start the unit while pid 1729762 (or any live opencode serve) holds 4099 — the ExecStartPre guard will refuse, by design.

## Rollback

```sh
# stop/disable the supervised unit
sudo systemctl disable --now opencode-server.service
# restore the original unit
sudo cp /tmp/opencode/backup-unit/opencode-server.service.orig /etc/systemd/system/opencode-server.service
sudo systemctl daemon-reload
# manual start path remains unchanged (original workflow intact):
# /usr/local/bin/opencode-server-start.sh  (reads creds from /root/.bashrc)
```

To revert only the env-file wiring, remove `EnvironmentFile=` and restore `ExecStart=/usr/local/bin/opencode-server-start.sh` + `WorkingDirectory=/home/opencode` from the backup.

## Verification record (this tick)

- `systemctl is-enabled opencode-server.service` -> `enabled`
- `systemctl is-failed opencode-server.service` -> `inactive` (no longer `failed`)
- `systemctl show` -> `ActiveState=inactive`, `UnitFileState=enabled`, `LoadState=loaded`
- `systemd-analyze verify /etc/systemd/system/opencode-server.service` -> exit 0 (no errors for this unit)
- `systemctl cat` -> matches block above (binary/args/cwd/XDG/port-guard/envfile)
- pid 1729762 alive, start time unchanged (`Wed Dec  9 22:04:42 2026`), cmd `serve --service`, cwd `/root`
- Foundry 9012 HTTP 200, Harbor 9013 HTTP 200
- `/etc/opencode-server.env` mode `0600 root:root`; no secret value in unit, docs, or task
- No restart performed. No signal sent to 1729762 / 575689 / 575692.
