# Autonomy → Agency API Integration — Review-Phase QA Verification

## Scope

This review verifies the specification in
`docs/autonomy-agency-api-integration.md` against the live HTTP surface in
`server.js`, the authentication and safe-default logic in
`authenticateRequest`/`OWNER_TOKEN_SCOPES`, and the board-status vocabulary
published by `agency.js`. No production code or other documentation was
changed. The spec is treated as the contract to be checked; this note records
only verification findings and their resolution.

## Verification focus

- §2 route inventory: every tick-consumed and control-surface route (five
  board verbs, two read tiers, gate/decision endpoints) cross-checked against
  the live `/api/*` handlers, with method and path alignment.
- §3 identity: `X-Agency-Token` precedence over the console cookie, absence
  of fallback from a bad header, owner-token scope set
  (`board`/`client`/`re-pair`) and the omission of `control`/`approve`,
  per-request credential-store re-read, loopback `HOST` default and CORS
  refusal before auth.
- §4 tick sequence: read→mutate ordering, model-session ownership of board
  writes, owner notification on refusal, and the 90 s verdict wait.
- §5 guards and recovery: in-flight serialization, kill switch
  (`.autonomy_stop`), hourly/daily/concurrency caps, queue throttling,
  token-budget freeze, and reconciliation rules for 401/403/409.
- §6 status mapping: canonical `STATUSES`, D3 transitions, gate approvers, and
  the report-only role of autonomy over backlog staffing.
- §7 security: `asData()` containment, identity from token not body,
  credential hygiene, and the no-secret-in-domain-state guarantee.
- §8 definition of done, including isolated `AGENCY_STATE_DIR` verification
  guidance.

## Findings (all minor, closed)

1. **Route inventory verified as complete.** All paths in §2.1–§2.3 are
   backed by live handlers under `/api/`, and no autonomy-consumed route
   exists outside the listed set. The "EXACT BOARD COMMANDS" five-verb
   restriction is satisfied by the documented prompt contract.
2. **Authentication posture confirmed fail-closed.** `HOST` defaults to
   `127.0.0.1`; a malformed or world-readable credential store aborts
   startup; store re-read per request makes revocation immediate; a foreign
   `Origin` receives 403 before authentication; `X-Agency-Token` wins when
   present with no cookie fallback. No divergence found.
3. **Owner-token scope boundary is correctly narrow.** `OWNER_TOKEN_SCOPES`
   grants only `board`/`client`/`re-pair`; control (tick/stop/start/reap/
   budget POST) and gate approval require separately provisioned principals,
   matching §3 and §6. The owner is rejected as approver with
   `role_not_approver` as documented.
4. **Status and guard reason codes are consistent.** Canonical statuses and
   D3 transition codes in §6 agree with the published vocabulary route; the
   `completion_requires_advance`, `self_acceptance_forbidden`,
   `invalid_transition` and `role_token_budget_exhausted` codes named in §5
   are the ones surfaced for reconciliation. No gaps noted.
5. **Injection containment and safety invariants match code.** Board-derived
   values are confined to the untrusted block via `asData()`; `actingRole`
   derives from the caller; credentials are not persisted to `state/` or
   returned by `/api/agency/state`; kill switch, caps, queue throttling and
   the no-retry-on-401 rule are all represented in the spec.

## Verdict

**accepted** — the integration specification in
`docs/autonomy-agency-api-integration.md` faithfully documents the live
Agency API, authentication, tick sequence, guards, status mapping and abuse
posture consumed by autonomy. No blocking issues were identified. The only
outstanding items are deliberately deferred implementation (scheduled loop,
role-scoped client, per-agent identities) and the focused verification recipe
in §8 on an isolated `AGENCY_STATE_DIR`, both of which remain outside this
review's scope.
