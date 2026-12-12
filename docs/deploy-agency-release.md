# Deploy — Agency Release (Readiness)

<!-- office:board-history-record -->

**Task:** task_i9ehbs (Deployment, DevOps/SRE, owner dso)  
**Sprint:** Sprint 1 — Agency Foundation  
**Date:** 2026-12-12

## Security gate

- `security_signoff` APPROVED by network_and_security (ns) — gate satisfied.

## Checks (real, run this tick)

- agency_rules_test 146/0
- agency_transition_test 100/0
- project_pipeline_test 119/0
- sop-consistency 323/0

## Release artifact

- Branch: `feat/skill-integration`
- HEAD: `2050b0c` ("docs: mark the historical task citations in today's verification records")
- Working tree clean at handoff.

## Deployment notes (no push/restart performed)

- No push, no PR, no tag, no release, no service restart performed (owner go-ahead required).
- Service drift: serving `99c4881`, tree `2050b0c` (agency.js, office-checks.js, server.js changed). A restart is needed to serve the current tree but MUST NOT be done without owner go-ahead (restart aborts in-flight subagents). Report to owner before restart.
- Rollback: git revert/checkout to last known good commit; state/ is server-owned (never hand-edit).

## Gate

- Verdict: release is ready for owner-authorized deploy/restart; no blocking gate remains.
