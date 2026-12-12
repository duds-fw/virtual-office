<!-- office:board-history-record -->
# Deployment Change Record

**Date:** 2026-12-12
**Task:** task_i9ehbs "Deploy agency release" (proj_office_build, Sprint 1, Deployment phase)
**Role:** DevOps/SRE (dso)

## Summary

Release office tree to serving runtime. Target tree HEAD: `053c051` (clean). Currently serving: `3e23453`. Service drift: STALE — serving `3e23453`, tree `053c051`; changed files: `agency.js`, `office-checks.js`, `server.js`.

## Preconditions

- Task `task_i9ehbs` is `in_progress`; no `blockedReason`; no pending gate on task (gates `{}`).
- Project has no recorded gate object (legacy delivering shape); no explicit `security_signoff` gate recorded.
- Known-good state reachable: `3e23453`.

## Recoverability

- HEAD `053c051` exists locally; working tree clean (`git status --porcelain` empty), verified by Orchestrator.
- Delivered files have no uncommitted changes.
- **PASS.** Rollback: `git checkout 3e23453` (one step, previous serving commit).

## Health

- `GET /api/agency/health` => 200, provider `ok=true`, `stuckSubagents=0` (verified by Orchestrator).

## Checks

Orchestrator, 2026-12-12, tree `053c051`:

| Check | Result |
|---|---|
| sop-consistency | 323/0 |
| agency_rules_test | 146/0 |
| agency_transition_test | 100/0 |
| project_pipeline_test | 119/0 |
| office_paths_test | 64/0 |
| queue_check | 10/0 |
| metrics_scope_test | 27/0 |
| bridge_test | 44/0 |

## Deployment action

NOT EXECUTED in this tick. Reason: restarting the office server would risk disrupting the active orchestrator session; AGENTS.md requires "If a service must be restarted, say so first" and DevOps SOP forbids restarting OpenCode from inside a session it hosts. Operator/owner must restart the office service to pick up `053c051` when safe.

## Outcome & rollback

- Release readiness VERIFIED; runtime still on `3e23453` (stale). Rollback armed (known-good `3e23453`). Observation window: pending actual restart.

## Verdict

RECOVERABILITY PASS. DEPLOY PENDING OPERATOR RESTART.
