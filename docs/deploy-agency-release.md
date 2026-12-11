# Deploy — Agency Release (Readiness)

<!-- office:board-history-record -->

**Task:** task_i9ehbs (Deployment, DevOps/SRE)  
**Sprint:** Sprint 1 — Agency Foundation  
**Date:** 2026-12-11

## Preconditions

- SOP consistency: 323 passed, 0 failed.
- Tests (real): agency_rules_test 146/0, agency_transition_test 99/0, project_pipeline_test 119/0.
- Git clean at handoff: `git status --porcelain` empty (office root).
- No secrets in commits; `state/` gitignored.

## Release artifact

- Branch: `feat/skill-integration`
- HEAD: `38ab304` (docs(ops): add runbook and SLA monitoring guide)
- Scope: agency foundation docs + verified engine/persistence/autonomy wiring (see task deliverables).

## Deployment notes (no push/restart performed)

- No push, no PR, no tag, no release, no service restart performed (owner go-ahead required).
- Service drift noted by tick: serving `99c4881`, tree moved ahead — restart/deploy requires owner awareness (restart aborts in-flight subagents).
- Rollback: git revert/checkout to last known good commit; state is server-owned (do not hand-edit).

## Gate

- Deployment requires `security_signoff` (network_and_security / security_operations_soc). Not approved in this harness.
