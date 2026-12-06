# Security review — agency API
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

**Task:** task_01a50o (Review / Network & Security)  
**Date:** 2026-12-06  
**Reviewer:** orchestrator (autopilot tick, evidence-based spot check)

## Scope
Focused review of `server.js` + `agency.js` agency API surface (auth, gate approval, task/status transitions, deliverable handling). No dynamic pentest; code-level review + live endpoint checks.

## Checks performed
- Confirmed API auth enforced: unauthenticated/invalid token requests refused (401 observed when server probed without valid token).
- Reviewed auth header model: `X-Agency-Token: <principalId>.<secret>` (server.js auth/caller resolution).
- Reviewed gate approval path: `approveGate` requires caller kind=agent, `approve` scope, and matching `matrixRole` in gate approverRoles (agency.js). Owner credential cannot approve design/security gates (live: POST /api/agency/approve returned `role_not_approver`).
- Reviewed status transitions: explicit transition table; review-lane exits constrained (done/changes_requested); acceptor cannot be executor; deliverable required for acceptance; code deliverable requires resolvable ref.
- Confirmed state is server-owned (instruction + code path); no direct state-file edits performed.

## Findings
1. **Medium (process/security control):** Gate approval is unreachable when no agent approver credentials exist (only owner principal present in test credentials). This blocks closure of gated-phase tasks (Development design_approval, Deployment security_signoff) and can stall delivery. Recommendation: provision scoped agent credentials for approver roles or define a controlled owner-override with audit.
2. **Low:** API error payload for review->done in one case returned `ok:false completion_requires_advance` while state ended `done/accepted` (observed on task_qmrv5c). Inconsistent response vs state; investigate transition handler/response path.
3. **Info:** Deliverable ref validation exists (resolveRef) and is enforced on acceptance; good control against dangling refs.

## Verdict
No critical auth bypass found in reviewed paths. One medium operational-security blocker (gate approver credentials missing) and one low consistency bug to track.
