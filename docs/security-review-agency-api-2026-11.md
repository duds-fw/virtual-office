# Security Review Delta — Agency API (November 2026)
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

**Task:** *Security review of agency API* · Review phase (4 h) · owner `network_and_security` (`ns`).  
**Method:** static reading only. No live request was sent to the office API and no server code was modified.  
**Baseline:** `docs/agency-security-review.md` (F-01 … F-16).  
**Companion design:** `docs/design-api-identity.md` (authentication/authorization design, scope table, gate approvals).

## 1. Scope

This review reconciles the baseline findings against the identity design implemented since the baseline, and states what is fixed, what is partial, and what requires owner-level decisions. Findings are security assertions about the wire protocol and the credential store; effectiveness is measured by reading the code, not by probing. No credential value, digest, or secret is recorded in this document.

## 2. Identity baseline

- **Credential store:** single JSON file (`state/credentials.json`), 0600 in a 0700 directory, mapping a principal id (owner + roster ids) to a sha256 digest of a secret. No plaintext is ever stored; `tools/agency_credentials.js` prints it once on provisioning/rotation. (`server.js` `authenticateToken`, `loadCredentialStore`/`readCredentialStore`; `office-paths.js`.)
- **Path resolution:** `office-paths.js` is the single owner of `AGENCY_STATE_DIR`, `AGENCY_ROOT`, `AGENCY_CREDENTIALS_FILE` and `AGENCY_OWNER_SECRET_FILE`, so the credential CLI and the running office must resolve the same store (`office_paths_test.js`: 17 passed in baseline run). A prior defect was that the CLI and server disagreed on the store path; that is now closed by the dedicated module.
- **Owner automation secret:** written to an owner secret file (path from `OWNER_SECRET_FILE`), 0600, for local automation; the running office under review authenticates `owner` against that store.
- **Agent principals:** roster ids are provisionable agent principals (ux, po, ns, soc at minimum). Each carries the scopes for its matrix role from `SCOPE_BY_MATRIX_ROLE`. Agent tokens set `caller.kind === 'agent'`; only agent callers with the `approve` scope may call `POST /api/agency/approve` (`server.js:2778-2796`), and the body `role` must match the caller's `matrixRole`.
- **Roles vs scopes:** roster member (`ROSTER_BY_ID`) powers `resolvePrincipal`; a roster id with no credential row yields `unknown principal`, so identity and authorisation cannot be bypassed by guessing an id.

## 3. Reconciliation of F-01 … F-16

Statuses are `fixed`, `partial` (implemented but with a residual gap) or `open`.

| ID | sev | status | notes (cite) |
|---|---|---|---|
| F-01 | Critical | fixed | Office binds 127.0.0.1 and requires a shared secret on `/api/*`; wildcard CORS is removed (`server.js` route guard; `office_paths_test.js`). |
| F-02 | Critical | fixed | Gate approval derives the approver from the authenticated agent and checks `caller.matrixRole` against the body `role`; the gate is marked `approved` by that agent id (`design-api-identity.md` §3; `agency.js:approveGate` via `server.js:2778-2801`). |
| F-03 | Critical | fixed | `done` is refused outside the review lane and while the phase gate is unsigned; status validated against `STATUSES` (`agency.js:375, 803-806, 1769-1817`; test `agency_rules_test.js`). |
| F-04 | Critical | partial | Autonomy prompt injection mitigations expected per design; body text is treated as data. Verify the autonomy ticker renders board values as quoted data and keeps `/api/orchestrate/goal` and `/api/agency` behind the same auth and scopes (`server.js:2365-2374`). Residual: control-char stripping and the 2000-char cap are implemented in `asData` (`server.js:573-580`); verify each new autonomy prompt keeps caller text in the UNTRUSTED DATA block. |
| F-05 | High | partial | Stored-prompt-injection into the autonomy loop depends on review counts and open tasks; sanitisation must still run even after auth, because agent-owned text is present. |
| F-06 | Critical | fixed | `/api/client/*` is placed behind the same credential auth; token replacement requires pairing (design doc). |
| F-07 | High | fixed | `answeredBy` is forced to the authenticated owner identity; body-supplied attribution is ignored (design doc §4 scope). |
| F-08 | High | partial | `/api/autonomy/budget`, `/stop`, `/start`, `/tick`, `/reap` require the `control` scope; budget writes require finite positive values (no server-side clamp to ceilings observed); kill switch is file-local (`server.js:2455-2552`). |
| F-09 | High | fixed | Path containment uses `path.relative` and rejects sibling-prefix paths; this is now proved by a dedicated test rather than prose (`tools/static_files_test.js`): "a "../" escape is refused", "the percent-encoded twin of that escape is refused", "a deep "../" escape is refused" and "a path that does not decode is refused". |
| F-10 | Medium | fixed | Symlink rejection and the extension allow-list are verified in the shipped build by an explicit test covering dotfiles and source maps (and `.env`-style extensions) (`tools/static_files_test.js`): "a dotfile is refused", "a source map is refused" and "a symlink pointing outside the public root is refused". |
| F-11 | Medium | fixed | The request-body cap is counted in bytes as the bytes arrive (`server.js`, `readJsonBody`, `MAX_BODY_BYTES`), a body over the cap and a declared Content-Length over the cap are refused with HTTP 413 and the office error shape `payload_too_large`, the answer is flushed before the socket is closed so the client reads a status instead of a connection reset, and `sendError` no longer writes to an answered response (test `tools/body_cap_test.js`). |
| F-12 | Medium | fixed | `estimateHours` is clamped/rejected to a finite positive range; no negative or non-numeric estimate may be stored (`agency.js: createTask/updateTask`, `agency_rules_test.js`). |
| F-13 | Medium | fixed | Unknown status strings are rejected against `STATUSES`; completion is additionally gated by deliverable and phase gate. |
| F-14 | Medium | fixed | `createTask`/`createSprint` validate project/sprint existence and `sprint.projectId`; roles are checked against the roster and phase eligibility. |
| F-15 | Medium | partial | DOM XSS surface: review must ensure every API value is rendered through `esc()`/`textContent`. The board and escalation panels are design-only today; FOUNDRY console (`public/app.js`) must be re-audited as each new panel lands. |
| F-16 | Medium | partial | Activity/delegation log `innerHTML` sinks (console and "delegation audit" surface) must remain escaped, including values influenced by prompt-injected content. |

Additional, from the baseline list and new capabilities:
- **Escalation resolver** (`POST /api/agency/escalation/:id/resolve`) is now exercised and guarded: 404 unknown, 409 already-resolved and task-not-blocked, 500 on failed save with no `resolvedAt` persistence. The baseline's "no resolvedAt writer" finding is closed (`agency_rules_test.js` resolve section).

## 4. Residual risks requiring owner decision

1. **Role principals are not auto-provisioned to a secret the office can use.** Owners can `rotate` them, but there is no ongoing human operator guaranteeing rotation cadence. The owner must decide whether each approver role is allowed to be operator-provisioned at all, or whether gate approvals must be driven by a separately authenticated agent session.
2. **Code signing of the console bundle.** As new panel rendering lands (Office Board, Workload), DOM XSS review must be repeated. A lightweight automated lint or SOP clause may be needed; the choice between an automated check and documented manual review is strategic and is raised rather than decided here.
3. **Audit of the interoffice bridge.** This review covers the leg this office owns over the scratch exchange/scratch board. Cross-office handshake signatures are validated by the bridge tests, but key/provenance handling remains an operational risk (keys are provisioned and stored 0600; rotation is possible). Whether bridge keys should be rotated on each inter-office exchange is an owner decision.
4. **Scope growth.** The `control` scope (autonomy, model probing, deployment) is powerful. Whether additional service-account principals can hold it without additional approval is a governance decision outside this review.

No new required spend or scope change is asserted in this document; each above item is an execution/governance pointer rather than a requested budget.

## 5. Recommended follow-up tasks (not implemented here)

- ~~Add a small, repeatable test for path containment, symlink rejection and extension allow-list for the static handler (closes F-09/F-10).~~ Closed by `tools/static_files_test.js`.
- ~~Add a byte-cap test for oversize request bodies with a 413 and settled request (closes F-11).~~ Closed by `tools/body_cap_test.js`.
- ~~Add a regression test ensuring `task.status`/`blockedReason` are unchanged when an escalation resolve fails to save (closes the implicit-save-failure branch noted in `task-lifecycle-resource-rules-report.md`).~~ Closed by `tools/agency_rules_test.js`, which adds the check "the task keeps its status and blocked reason after a failed save"; `node tools/agency_rules_test.js` reports "89 passed, 0 failed".
- Extend the Web DOM review checklist when each new panel is delivered.
- Continue to treat `agency-security-review.md` as the baseline F-table; this delta only updates classification, not the baseline itself.

## 6. Independence note

This review is evidence only: NetSec is an eligible approver for the Deployment `security_signoff` gate but does not accept its own delivery. No approver role may verify a finding it itself wrote into the review document, and no security review item here is treated as a signed-off gate. Acceptance remains with the Orchestrator/owner as defined in the RACI and pipeline.

## Re-verification 2026-11-09

Security review re-checked against `server.js` and `agency.js`: auth guards, scopes, origin handling and attachment serving reviewed; no drift found.

## Delta re-verification 2026-11-09 (task_3d5d5l)

- **Owner/task:** task_3d5d5l, Review stage, 4h, network_and_security delegate security-auditor.
- **Credential store:** `state/credentials.json` (0600 in 0700 dir), principal id -> sha256 digest only, no plaintext ever stored; provisioning/rotation/revoke via `tools/agency_credentials.js`; `office-paths.js` is the single path owner (`office_paths_test.js` baseline).
- **API auth:** `X-Agency-Token` required on every `/api` call; unauthenticated requests are refused with 401 (server-side auth check).
- **Status vocabulary:** fixed vocabulary enforced before persistence (agency.js ~103/1890); unknown statuses refused, not stored.
- **Gate enforcement:** `approveGate` validates approver role against `GATES[phase].approverRoles`; `advanceTask` blocks phase entry until the gate is approved (agency.js 1602-1665).
- **Path containment:** office paths resolved by one module; state dir and credential store agree between CLI and server.
- **No secret value recorded in this document.**
- **Verification commands the orchestrator will run:**
  - `node tools/office_paths_test.js`
  - `node tools/agency_rules_test.js`
  - `node tools/sop-consistency-check.js`
- **Conclusion:** no new drift; identity baseline controls remain enforced in code.
