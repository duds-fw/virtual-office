# Security Sign-Off — task_i9ehbs "Deploy agency release"

Date: 2026-12-12
Gate: security_signoff
Source review: docs/agency-api-security-review-2026-12-12.md (commit b6e64e3)
Deploy record: docs/deploy-agency-release.md (HEAD 2050b0c)

## Decision: APPROVED (conditional on tracked residual risks)

Rationale: the 2026-12-12 review verifies the auth/authz boundary holds
(8 controls: unauthenticated refusal, constant-time digest compare,
roster-derived scopes/roles, gate-approval role enforcement, attachment
path/claim checks, no direct state writes, 1 MB body cap, protected
token-spending routes). No finding is a boundary bypass and none is Critical
or High; SOP-7.3 bars approval only while a Critical finding is open.

## Residual risks (tracked, not blocking)
- SEC-06 (medium): triage writes metadata before the transition verdict.
- SEC-07 (medium): unowned project stages (registered→triaged etc.).
- SEC-08 (medium): decision attribution taken from request body.
- F-19 (medium): OPENCODE_BIN env-controlled; CLI runs as server user.
- SEC-11 (low): console cookie lacks Secure; no frame-ancestors.
- SEC-12 (low): no credential-verify lockout.
- F-18 (low): no per-IP/per-principal rate limiter.

## Gate mechanics
- Approver: network_and_security (ns); security_operations_soc must concur
  (SOP-4.5, SOP-7.5 — no self-signoff of produced remediation).
- No push, PR, tag, release or service restart performed.
- Service drift remains (serving 99c4881 vs tree 2050b0c); owner-aware
  restart required before the new tree is live.