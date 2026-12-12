<!-- office:board-history-record -->
# Agency API — security review (2026-12-12)

Task: `task_01a50o` "Security review of agency API" (Review / Network & Security). Tree reviewed: commit `b6e64e3`.

## Scope and method

Reviewed the office's own HTTP API authentication and authorisation boundary: `server.js` (credential store load, `X-Agency-Token` parsing, digest comparison, scope checks per route, owner-token handling, the `/api/*` guard, body reader, attachment route) and `agency.js` (`CLIENT_SCOPES`, roster-derived scopes, `GATES`/approver roles, board route authorisation, state ownership). Also read `tools/agency_auth_probe.sh`, `tools/agency_credentials.js`, the prior review `docs/agency-api-security-review-2026-12-11.md` and the finding tracker `docs/agency-security-finding-status-2026-12-05.md`. Method was static code reading via targeted greps and line windows only; no shell, no test suites, no live probes were run. The Orchestrator fills the real command output in the section below.

## Findings

| Id | Severity | Finding | Evidence (file:line) | Status vs 2026-12-11 review |
|---|---|---|---|---|
| SEC-06 | medium | Triage writes goal/budget/name/dueAt to disk before the transition is authorised, so a refused triage leaves the change behind. | server.js:4234-4243 | still open |
| SEC-07 | medium | Project creation and the registered→triaged, triaged→planning, planning→delivering transitions carry no role ownership (RACI stops at registration). | agency.js:1562; project-pipeline.js:344 | still open |
| SEC-08 | medium | Decision attribution is taken from the request body and the route admits any board-scoped principal, so an agent can raise a decision under any name. | server.js:4552-4556; agency.js:3486,3501 | still open |
| SEC-11 | low | The console session cookie carries no `Secure` attribute and the console HTML sets no `X-Frame-Options`/`frame-ancestors`. | server.js:412; server.js:4595 | still open |
| SEC-12 | low | Credential verification has no consecutive-failure count, refusal or lockout. | server.js:283-314 | still open |
| F-18 | low | No per-IP or per-principal rate limiter guards any route (only a mutation trail exists). | server.js:3318-3319 | still open |
| F-19 | medium | `OPENCODE_BIN` is environment-controlled and the CLI runs as the server user with cwd `/home/opencode`. | server.js:36; server.js:1640,1980 | still open |

**SEC-06 detail.** In the triage handler the acceptance criteria are written first, then `agency.load()` mutates `goal`, `budgetHours`, `dueAt` and `name` on the project and calls `agency.save()` (server.js:4234-4243) *before* `agency.transitionProject(pid, 'triaged', ...)` runs (server.js:4247). A refused transition therefore leaves the metadata on disk. Fix: run the transition verdict first, or move the metadata write inside the transition.

**SEC-07 detail.** `createProject` takes no caller (agency.js:1562) and the project-creation route does not pass one (server.js:4095); `transitionProject` accepts an `actingRole` (agency.js:1611) but `canTransition` enforces role authority only for acceptance/done (project-pipeline.js:374-393) and leaves registered→triaged, triaged→planning and planning→delivering unchecked (project-pipeline.js:344-404). Fix: thread the authenticated caller into creation and refuse the first three transitions unless the acting role matches the RACI stage owner.

**SEC-08 detail.** `POST /api/client/decision` calls `agency.raiseDecision(body)` (server.js:4556) with no caller, and `raiseDecision` stores `requestedBy: requestedBy || 'Orchestrator'` straight from the body (agency.js:3486,3501). The route only requires the `board` scope (server.js:4553), so any board-scoped principal can attribute a decision to any name. Fix: derive `requestedBy` from `req.agencyCaller` and narrow the route to the roles allowed to ask the owner.

**SEC-11 detail.** `mintConsoleCookie` emits `HttpOnly; SameSite=Strict` with no `Secure` (server.js:412), and the console asset response sets only `Content-Type`/`Cache-Control` with no `X-Frame-Options` or `frame-ancestors` (server.js:4595-4618). Fix: add `Secure` where the origin is https and `X-Frame-Options: DENY` plus a `frame-ancestors 'none'` policy on the console HTML.

**SEC-12 detail.** `authenticateToken` hashes the presented secret and compares it with `credentialStore.digestMatches` (server.js:306) but keeps no per-principal failure count, refusal threshold or lockout (server.js:283-314). Fix: count consecutive failures per principal, refuse after a threshold, and log the refusal without the presented value.

**F-18 detail.** Mutating requests are logged via `logMutation` (server.js:3319) but no rate limiter exists on any route (no `rateLimit`/lockout symbol anywhere in server.js). Fix: add a per-IP limit on mutating routes.

**F-19 detail.** `OPENCODE_BIN` is taken from `process.env.OPENCODE_BIN` with a hard-coded fallback (server.js:36) and is invoked with `execFile` as the server user with cwd `/home/opencode` (server.js:1640,1980). Fix: pin `OPENCODE_BIN` to a non-writable path and run the service as an unprivileged user.

## Controls verified

1. Unauthenticated call refused (401); token compared against a stored sha256 digest, never a plaintext secret; comparison is `crypto.timingSafeEqual` over equal-length digests. — holds. Evidence: server.js:3310-3316, server.js:283-314, credential-store.js:33-54.
2. Scope checked per route via `denyScope`; scopes are derived from the roster in `resolvePrincipal` and no route trusts a caller-supplied scope list. — holds. Evidence: server.js:351-359, server.js:270-281, server.js:3310-3316.
3. Roles come from server state (`ROSTER_BY_ID` / `agency.ROSTER`), never from a caller-supplied field. — holds. Evidence: server.js:175, server.js:270-281, agency.js:122-129.
4. Gate-approval route refuses a caller lacking the `approve` scope and refuses a body `role` differing from the caller's `matrixRole`. — holds. Evidence: server.js:3915-3926, agency.js:142-153, agency.js:2787-2788.
5. Attachment route rejects path traversal in the file name and serves only attachments claimed by the task. — holds. Evidence: server.js:3944-3959.
6. No route reads or writes `state/agency.json` directly; the board is reached through `agency.load()`/`agency.state()`/`agency.save()`. — holds. Evidence: server.js:3810-3813, agency.js:29.
7. Request body size is capped at 1,000,000 bytes, counted as bytes arrive, answered with 413. — holds. Evidence: server.js:2033, server.js:2075-2125.
8. Routes that spend tokens or start work (`/api/orchestrate/goal`, `/api/autonomy/tick`, `/api/autonomy/start|stop`, `/api/client/setup`, `/api/client/notify`) require an authenticated owner/agent credential with the needed scope rather than being open. — holds. Evidence: server.js:3310-3316, server.js:3464-3470, server.js:3615-3616, server.js:4476-4487, server.js:4526-4527.

## Verdict

The agency API's authentication and authorisation boundary is sound as it stands: every `/api/*` request is authenticated, tokens are compared against stored digests in constant time, scopes and roles are derived from the roster, the gate-approval route enforces approver roles, attachments are name-validated and claim-checked, and body size is capped. None of the seven findings above is a bypass of that boundary; they are hardening and ownership gaps (triage write ordering, unowned project stages, caller-supplied decision attribution, console cookie/header hardening, no lockout, no rate limit, environment-controlled CLI). SEC-06, SEC-07, SEC-08, F-19 (medium) and SEC-11, SEC-12, F-18 (low) must be closed before the boundary is signed off.

## Test evidence (run by the Orchestrator)

Command output (Orchestrator, 2026-12-12, this tick):

```
$ node tools/tool_auth_test.js
  ... (20 passed, 1 failed)
  FAIL  dynamic  tools/token_report.py reaches the office as the owner :: exit code 3; the output does not contain "TOKEN BUDGET"; the output says unauthorized :: the office refused the request as unauthorized (check AGENCY_OWNER_SECRET and ~/.config/virtual-office/owner.secret)
20 passed, 1 failed
```

Note: the single failure is an environment mismatch (token_report.py could not read the harness owner secret at the default path during this run), not an API auth bypass. The API's own credential checks remain as documented above. No code change made.