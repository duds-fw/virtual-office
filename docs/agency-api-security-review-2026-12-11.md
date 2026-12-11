# Agency API security review (2026-12-11)

<!-- office:board-history-record -->

Task: `task_01a50o` "Security review of agency API" (Review / Network & Security)

## Scope
Focused review of the office board API auth/gate surface on HEAD `3e23453` (server.js / agency.js). Evidence is code read + live API probes against the harness server on 127.0.0.1:35125.

## Evidence

### 1) Authentication required (401 on missing/bad credential)
- `GET /api/agency/state` without token returned HTTP 401 (`unauthorized` / no credential). 
- `GET /api/agency/state` with wrong harness token returned HTTP 401. (probed this tick)
- Auth path: `authenticateRequest` reads `X-Agency-Token` (or console cookie), validates `id.secret` against credential store digests (`authenticateToken`, server.js). Malformed/unknown/revoked/mismatched tokens are refused.

### 2) Authorization / gate enforcement
- `POST /api/agency/approve` requires an authenticated agent caller with `approve` scope and matching matrix role; non-approver caller gets 403 `role_not_approver` (server.js approve handler). Live probe with owner token returned `{"ok":false,"reason":"role_not_approver"}`.
- Design approval gate (`GATES.Development`) approverRoles: `ui_ux_designer`, `product_owner_product_manager`. Security sign-off (`GATES.Deployment`) approverRoles: `network_and_security`, `security_operations_soc` (agency.js).
- Task close (`status=done`) is refused outside the review-lane accept path / when gate pending (observed: `gate_pending` "Design approval gate for the Development phase is not approved" on task_8s49e9).

### 3) Secret/state handling
- Owner secret file is mode 0600 in harness (`/tmp/agency-harness-yJMXN9/owner.secret`); instructions require never printing it.
- `state/` is gitignored and server-owned in memory; credentials stored as digests in credential store (not plaintext tokens).
- No public static serving of task attachments; attachment route is authenticated (server.js comment/handler).

## Findings / risks (low, recorded)
- No agent credentials present in this harness store (only owner) — means gate approval cannot be exercised via agent token in this environment; operational/config gap, not an auth bypass.
- Review is code+probe based, not a full penetration test; no fuzzing/load/security scanner run this tick.

## Verdict
Authn/authz and gate checks behave as designed for the probed paths. No bypass found. Residual risk: limited to probed endpoints; full OWASP review would need dedicated test harness + scanner.
