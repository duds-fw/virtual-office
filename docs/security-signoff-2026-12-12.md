<!-- office:board-history-record -->
# Security sign-off — task_i9ehbs "Deploy agency release" (2026-12-12)

Delegate: network_and_security (security-auditor). Source review: `docs/agency-api-security-review-2026-12-12.md` (commit b6e64e3). SLA context: `docs/runbook-sla-monitoring.md`.

## Recommendation: BLOCK security_signoff

The authentication/authorisation boundary holds (8 controls verified): unauthenticated refusal, digest compare in constant time, roster-derived scopes/roles, gate-approval role enforcement, attachment path/claim checks, no direct state writes, 1 MB body cap, protected token-spending routes. No finding is a boundary bypass. However, the review's verdict is that the open findings must be closed before the boundary is signed off, and four of them are medium. A deploy sign-off cannot be granted while they remain open and unaccepted.

## Findings classification for deploy

| Id | Sev | Classification | Rationale |
|---|---|---|---|
| SEC-06 | medium | BLOCKER | Triage writes goal/budget/name/dueAt before the transition verdict; a refused triage leaves metadata on disk. Data-integrity defect, not cosmetic. |
| SEC-07 | medium | BLOCKER | Project creation and registered→triaged/triaged→planning/planning→delivering carry no RACI ownership; any board-scoped principal can drive stages. |
| SEC-08 | medium | BLOCKER | Decision attribution taken from the request body; any board-scoped principal can raise a decision under any name. Audit-integrity defect. |
| F-19 | medium | BLOCKER | `OPENCODE_BIN` env-controlled, CLI runs as server user with cwd /home/opencode. Supply-chain/runtime hardening gap. |
| SEC-11 | low | ACCEPTED-RISK | Console cookie lacks `Secure`; no `X-Frame-Options`/`frame-ancestors`. Only matters over https origin; tracked. |
| SEC-12 | low | ACCEPTED-RISK | No consecutive-failure count/lockout on credential verify. Mitigated by digest + timing-safe compare; tracked. |
| F-18 | low | ACCEPTED-RISK | No per-IP/per-principal rate limiter; only mutation trail exists. Tracked. |

## Conditions to lift the block

1. Close or obtain owner risk-acceptance for SEC-06, SEC-07, SEC-08, F-19 (medium blockers).
2. Confirm SEC-11/12/F-18 remain tracked with owners and target sprints (accepted-risk).
3. Gate-approval route already enforces approver role (server.js:3915-3926) — re-verify after any change to that path.

## Note on gate mechanics

This is a sign-off recommendation only. The `security_signoff` API gate must be signed by an agent caller holding the `approve` scope (server.js:3915-3926; agency.js:2787-2788); a body `role` differing from the caller's `matrixRole` is refused. Neither approver may sign off a remediation it produced (SOP-7.5). The second approver (security_operations_soc) must concur before the gate closes.