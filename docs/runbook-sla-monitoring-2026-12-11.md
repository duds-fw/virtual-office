# Runbook & SLA monitoring (Sprint 1 — Agency Foundation)

<!-- office:board-history-record -->

Task: `task_8uoezt` (Operations / IT Support & Service Desk)  
Date: 2026-12-11 · HEAD at time of check: `42649d6`

## Service
- Entry: `server.js` (Node). Default office root: `/home/opencode/virtual-office`.
- State: server-owned in memory, persisted to `state/` (never edit while running; never commit `state/`).
- Health: `GET /api/agency/health` (auth required) — provider health, stuck subagents.
- Board/state: `GET /api/agency/state` (auth required).
- Metrics: `GET /api/agency/metrics` (optionally `?projectId=`; unknown projectId => 404). Returns velocity, SLA, lead time, utilization.
- Workload: `GET /api/agency/workload`; Savings: `GET /api/agency/savings`.

## Start / restart (local)
- Do not restart OpenCode. Restarting the office server drops in-flight work — announce first.
- Typical: `cd /home/opencode/virtual-office && PORT=<port> HOST=127.0.0.1 AGENCY_STATE_DIR=<state_dir> AGENCY_OWNER_SECRET_FILE=<secret_file> nohup node server.js > /tmp/office-<port>.log 2>&1 &`
- Verify: `curl -s -o /dev/null -w "%{http_code}" -H "X-Agency-Token: owner.$(cat <secret_file>)" http://127.0.0.1:<port>/api/agency/state` => 200.

## SLA / monitoring checks
- SLA compliance: from `/api/agency/metrics` (`sla`/compliance fields) — tracked from real task data (agency_rules_test covers SLA fraction).
- Utilization: `/api/agency/metrics` and `/api/agency/workload`; capacity per role enforced by dispatcher (no over-allocation).
- Stuck work: `/api/agency/health` for stuck subagents; board `blockedReason` / review lane for stuck tasks.
- Token/budget: `/api/agency/state` token fields; daily budget guard (per-role cap, orchestrator uncapped).

## Incident handling
- Auth failures: confirm `X-Agency-Token` header (`owner.$(cat <secret_file>)`), secret file 0600, credential store present.
- Gate blocked: design_approval (ui_ux_designer or product_owner_product_manager) / security_signoff (network_and_security or security_operations_soc). Request correct approver; do not bypass.
- Dirty office root: `git -C /home/opencode/virtual-office status --porcelain` must be empty before tick end; commit deliverables, never commit `state/`.
- Drift: `service_drift` in tick data shows serving vs tree SHA; code moves require restart (announce first).

## Evidence
- Grounded in server.js routes/auth, agency.js gates (GATES), and existing test coverage (`agency_rules_test.js`, `agency_transition_test.js`) passing on 2026-12-11.
