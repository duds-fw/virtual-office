# Runbook — SLA & Monitoring (Virtual Office)

<!-- office:board-history-record -->

**Task:** task_8uoezt (Operations, IT Support / Service Desk)  
**Sprint:** Sprint 1 — Agency Foundation  
**Date:** 2026-12-11

## Service

- Office root: `/home/opencode/virtual-office` (server: `server.js`, default port 9012, host 127.0.0.1).
- State: server-owned in memory, persisted to `<state dir>/agency.json` (atomic save). Do not hand-edit state while server runs.

## Health checks

- API health: `GET /api/agency/health` (provider health, stuck subagents).
- Board/state: `GET /api/agency/state` (board, tasks, roster, metrics, standup).
- Workload/capacity: `GET /api/agency/workload`.
- Metrics: `GET /api/agency/metrics` (velocity, SLA, lead time, utilization).
- Token/budget: `GET /api/agency/savings` and token fields in state.

## SLA signals (watch)

- Task blocked > 24h or `blockedReason` set → escalate via escalation path (agent → PO → Orchestrator → owner).
- Review lane items waiting for verdict → accept/request changes (do not leave holding capacity).
- Gate pending (design_approval / security_signoff) → request correct approver role.
- Token budget percent nearing limit / per-role budget exceeded → work refused until next local day; do not spin.
- Service drift (serving commit != tree) or uncommitted office files → fix before closing tasks.

## Operator actions

- Restart only with owner awareness (restart aborts in-flight subagents). Never restart OpenCode.
- Never push/tag/release without owner go-ahead. Never commit `state/`.
- After code change: run relevant tests (sop-consistency, agency_rules_test, agency_transition_test, project_pipeline_test) and keep git clean.
