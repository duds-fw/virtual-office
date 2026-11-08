# Acceptance Gate Sign-Off Verification

## Scope

This report verifies the security sign-off phase gate in the Virtual Office pipeline. Evidence is drawn from `agency.js` phase/gate definitions and `approveGate`, the rules test suite, and the `/api/agency/approve` route in `server.js`. It checks four properties: the security gate is the next phase gate for `Review` work, only an approver holding the `approve` scope and an allowed matrix role may pass it, it cannot be passed twice, and an unqualified caller receives `reason: role_not_approver`.

## Workflow

1. Pipeline order is `Planning → Analysis → Design → Development → Review → Deployment → Operations`. The gate attached to the next phase after `Review` is `Deployment`, whose gate id is `security_signoff` (`agency.js`, gate definition).
2. `approveGate(taskId, gateId, caller)` first requires a non-null agent caller whose `scopes` include `approve`; otherwise it returns `role_not_approver`.
3. It then resolves the gate that may be signed: the gate of the phase the task is in, or the gate of the phase after it. A request naming a gate of neither phase is rejected — `gate_not_next_phase` when one of the two phases does carry a gate, `no_gate_for_phase` when neither does, `no_next_phase` when the task sits in the last phase — preventing out-of-order approvals. (Amended 2026-11-08: this step originally derived the next-phase gate only and rejected a current-phase gate with `gate_not_next_phase`; `eae565c` widened the rule to the gate of the phase the task is in as well, and the three refusals keep their own names.)
4. It rejects an already-approved gate with `gate_already_approved`, preventing double passage.
5. Finally it checks `phaseGate.approverRoles.includes(caller.matrixRole)` and returns `role_not_approver` when the matrix role is not allowlisted.
6. The HTTP path `/api/agency/approve` performs the same `approve`-scope check before delegating to `agency.approveGate`, returning HTTP 403 on failure.

## Evidence

| Claim | Source |
| --- | --- |
| `security_signoff` gate guards entry to `Deployment` | `agency.js` `PHASES`/`GATES` definitions; `tools/agency_rules_test.js:56-69` (`gate === 'security_signoff'`, advance then succeeds after sign-off by `security_operations_soc`) |
| Advance into `Deployment` is blocked until sign-off | `tools/agency_rules_test.js:58-62` (`reason === 'gate_pending'`) |
| `security_operations_soc` may sign off | `tools/agency_rules_test.js:64-65` (`soc.ok === true`) |
| Unqualified caller returns `role_not_approver` | `tools/agency_rules_test.js:46-47` (`wrong.reason === 'role_not_approver'`); `agency.js` `approveGate` lines 1481 and 1499; `server.js` lines 2725-2748 |
| Gate cannot be passed twice | `agency.js` approveGate lines 1495-1497 (`gate_already_approved`) |
| API enforcement and HTTP 403 mapping | `server.js` lines 2725-2748 (`role_not_approver` → 403) |

Configured approver roles for `security_signoff` are `network_and_security` and `security_operations_soc`; both remain subject to the `approve`-scope check.

## Residual Risk

- The configured allowlist contains two roles, not solely `security_operations_soc`; any holder of the `approve` scope in `network_and_security` can also pass the gate under current configuration.
- `approveGate`'s string-caller coercion grants a synthetic `approve` scope, so direct in-process callers can satisfy the scope check; production callers rely on `req.agencyCaller` and the HTTP route enforcement.
- No shipped test exercises the `gate_already_approved` branch; coverage exists only in `approveGate` logic.
- Gate approval has no expiry or reviewer-rotation policy; a once-approved `security_signoff` remains valid for the task lifecycle.
- The report verifies logic only; it does not perform runtime penetration testing.|