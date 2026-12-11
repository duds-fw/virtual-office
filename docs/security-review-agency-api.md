# Security Review — Agency API

<!-- office:board-history-record -->

**Task:** task_01a50o (Review, Network & Security)  
**Sprint:** Sprint 1 — Agency Foundation  
**Date:** 2026-12-11

## Scope

Reviewed agency API surface in `server.js` / `agency.js` for auth, authorization, input handling, and secret hygiene.

## Findings (factual)

- **Authn:** Board/API calls require `X-Agency-Token`; unauthenticated requests refused (401). Owner secret stored as 0600 file; credential store holds digests (not plaintext).
- **Authz:** Role/scope checks enforced (e.g. approve endpoint requires agent caller with `approve` scope; role mismatch refused). Client scopes limited to board/client.
- **State/secret hygiene:** Server owns state in memory; `state/` is gitignored (includes `client.json` token). No secrets committed.
- **Input validation:** Task/project/sprint creation validates required fields, bounds (estimateHours 0.25–200), status transitions, gate rules, and project/sprint linkage (agency.js/project-pipeline.js).
- **Transport/ops:** CORS configured via env; service binds as configured (default localhost). No evidence of secret leakage in API responses reviewed.

## Checks

- `node tools/sop-consistency-check.js` → 323 passed, 0 failed (tick-reported / verified earlier this run).
- Lifecycle/transition tests: agency_rules_test 146/0, agency_transition_test 99/0, project_pipeline_test 119/0.

## Residual risk / follow-ups

- Approve endpoint correctly denies non-approver callers (confirmed by 403 `role_not_approver` on owner token). Gate approval requires provisioned approver agent credentials.
- Continue to keep owner secret out of logs/reports; rotate on suspected exposure.
