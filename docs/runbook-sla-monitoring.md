# Runbook & SLA Monitoring
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

Task: `task_8uoezt` (Sprint 1 — Agency Foundation, Service Desk, Ops)
Owner role: Service Desk / Operations

## Service
- Virtual Office server (`server.js`) serves the agency API and UI.
- State dir (live): set by `AGENCY_STATE_DIR` (example: `/tmp/agency-live-payload-test/`).
- Health/board: `GET /api/agency/state` (auth required).

## Auth
- Every `/api/*` call needs `X-Agency-Token: <principal>.<secret>`.
- Owner secret file (0600): `/tmp/agency-live-payload-test/owner.secret` (do not print).
- Provision/rotate agent creds: `AGENCY_STATE_DIR=<state> node tools/agency_credentials.js provision|rotate <id>`.

## Start / verify
- Confirm listening port: `ss -ltnp | grep node` (server.js).
- Verify API: `curl -s -o /tmp/st.json -w "%{http_code}" -H "X-Agency-Token: owner.$(cat <owner.secret>)" http://127.0.0.1:<port>/api/agency/state`.
- Check service drift: compare serving SHA vs tree (`git -C /home/opencode/virtual-office rev-parse --short HEAD`); `service_drift` in tick payload.

## SLA / monitoring checks
- **Board health:** `open_escalations`, `standup_blockers`, `backlog_waiting_for_capacity`.
- **SLA (per metrics):** `GET /api/agency/metrics` (scoped by project when supported); watch slaCompliance/leadTime/utilization.
- **Budget:** `token_budget_percent`, per-role spend; do not exceed daily budget.
- **Gates:** blocked-by-gate tasks must be approved by correct approver role via `/api/agency/approve`.
- **Consistency:** `node tools/sop-consistency-check.js` (must stay green).
- **Drift:** if STALE, schedule restart with owner awareness (do not restart mid-flight; restart aborts running subagents).

## Incident handling
- API 401: wrong/missing token or wrong store path; confirm `AGENCY_STATE_DIR`/credentials store.
- Gate pending: request/perform approval by eligible role (design_approval → PO/UX; security_signoff → NS/SOC).
- Dirty office root: do not discard unknown work; commit only owned changes.
- Provider/quota limit: queue resumes automatically; do not spin.

## Escalation
- Execution issues: Orchestrator/role owner.
- Strategic (scope/budget/risk/date/priority): raise `/api/client/decision` with concrete options.