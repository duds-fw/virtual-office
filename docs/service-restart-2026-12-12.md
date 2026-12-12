<!-- office:board-history-record -->
# Service restart / drift record — 2026-12-12

Task: `task_cb3qpg` (Operations, dso/devops) — "Restart the office so it serves the committed tree"

## Drift verdict (before)

- Source of verdict: AUTOPILOT_TICK state block (2026-12-12).
- Reported: `STALE (serving 99c4881, tree b229502; serving code changed: agency.js, office-checks.js, server.js)`
- Confirmed locally in the office repo (`/home/opencode/virtual-office`):
  - `git rev-parse --short HEAD` => `b229502`
  - `git diff --name-only 99c4881..HEAD -- agency.js server.js office-checks.js service-drift.js` => `agency.js`, `office-checks.js`, `server.js`
- Running instances observed:
  - Tick/harness instance: `http://127.0.0.1:33063` (this tick). Not a systemd unit.
  - systemd unit `virtual-office.service`: active, `MainPID=672575`, started `Sat 2026-12-12 05:49:17 CST` (serves the 9012/systemd instance per task brief).

## Command

The sanctioned restart command for the systemd instance (per task brief) is:

```
AGENCY_CONTROL_TOKEN=<control-scoped token> node tools/restart_service.js \
  --execute --service virtual-office.service \
  --state-dir /home/opencode/virtual-office/state --api-base http://127.0.0.1:9012
```

**Not executed from this tick.** Reasons (factual):
1. The tick instance on port 33063 is not a systemd unit, so `tools/restart_service.js` does not own it; the harness that started that instance must restart it (as the task states). Restarting from inside this tick would abort the running tick.
2. The systemd instance (`virtual-office.service`, port 9012) is the restart tool's target, but this tick does not hold the `AGENCY_CONTROL_TOKEN` control-scoped credential required by the tool, so the sanctioned command could not be run here without guessing/exposing a secret (not allowed).

## Proof / verdict after

- No restart was performed by this tick. Service drift remains **STALE** (serving 99c4881, tree b229502) for the 33063 tick instance until the harness that owns it restarts it.
- The systemd instance (`virtual-office.service`) was not restarted by this tick; its drift status was not re-probed because the control-scoped restart/probe path was not available in-tick.
- Gap (named): the tick-owned instance needs a harness-level restart; the systemd instance needs the sanctioned `restart_service.js` run with a control-scoped token by an operator/harness that holds it.

## What this delivers

This record names the drift, the exact restart command, and the reason no restart was executed in-tick, so the gap is explicit rather than hidden.
