# Security review — agency API (task_01a50o)

<!-- office:board-history-record -->

## Scope
- `server.js` — HTTP API routing, auth/origin gate, body parsing, cookie/session handling, agency/project endpoints, evidence serving.
- `agency.js` — task/project mutation, gate approval, caller resolution/authority.
- `credential-store.js` — credential digest/storage/compare.
- `office-paths.js` — state/credential path resolution.

Method: targeted source review (read/grep) of auth boundaries, role checks, input handling, path handling, and state mutation paths. No dynamic exploit run; no dependency scan (office is zero-dependency by design).

## Findings

### 1. Broken access control on task lifecycle via string caller resolution (High)
- **Where:** `agency.js:2662-2695` (`_asCaller`), used by `approveGate`/task mutations (e.g. `agency.js:2683+`, task status/advance/cancel/create/assign call sites around `2177,2289,2596,3130,3357`).
- **Issue:** `_asCaller` accepts a plain string and resolves it to a roster member with that member's scopes (`board` + role scopes). Task lifecycle functions that rely on `_asCaller` but do not enforce a specific scope/role can be driven by any authenticated principal that can supply/resolve to a privileged name. `approveGate` correctly requires `kind==='agent'` and `approve` scope; other lifecycle mutations are not equivalently constrained by caller role in the same way.
- **Evidence:** `_asCaller` returns scopes derived from roster membership for any matching string (`SCOPE_BY_MATRIX_ROLE[member.matrixRole]`), without binding to the authenticated request identity.
- **Recommendation:** For mutating task/project endpoints, require the authenticated `req.agencyCaller` object (not a string) and enforce explicit scope/role per action (`board` read vs task-mutate vs approve). Reject string callers on privileged mutations.

### 2. Triage endpoint mutates project fields without role/field authorization (High)
- **Where:** `server.js:4147-4183` (`POST /api/agency/project/:id/triage`).
- **Issue:** After writing acceptance criteria (which does pass caller), the handler loads state via `agency.load()/save()` and directly mutates `project.goal`, `project.budgetHours`, `project.dueAt`, `project.name` from request body with no role/scope check and no schema/size validation beyond basic type coercion. Any authenticated caller that can reach the route can change budget/goal/due/name.
- **Evidence:** Direct mutation + `agency.save()` at `server.js:4163-4175`; only `transitionProject` receives `actingRole`, but field mutation happens before/independent of a field-level auth decision.
- **Recommendation:** Move field updates into an agency function that validates caller authority and field constraints (budget/due/goal ownership rules); reject unauthorized field changes with 403.

### 3. Console session cookie lacks `Secure` attribute (Medium)
- **Where:** `server.js` console-session cookie issuance (Set-Cookie path near `server.js:4538`).
- **Issue:** Cookie is set for console auth; if served over HTTPS tunnel without `Secure`, it can be sent on plain HTTP in mixed scenarios. (HttpOnly/SameSite intent should be confirmed alongside.)
- **Evidence:** Set-Cookie header is emitted at response time; cookie attributes need to include `Secure` when behind TLS/tunnel.
- **Recommendation:** Set `HttpOnly; Secure; SameSite=Lax` (or Strict where compatible) and bind to HTTPS deployments.

### 4. Body size limit exists but error/parse handling should stay uniform (Low)
- **Where:** `server.js` `readJsonBody` (body cap/JSON parse).
- **Issue:** JSON body parsing is capped; ensure all mutating routes use it (they appear to) and return consistent 4xx on malformed/oversize input to avoid ambiguous client behavior.
- **Recommendation:** Keep single body reader; add/keep tests for oversize/malformed bodies on mutate endpoints.

### 5. Origin allow-list gate is present; deny-by-default is good (Low / positive control)
- **Where:** `server.js` origin handling (CORS allow-list, 403 on foreign Origin).
- **Issue:** None; note that requests with no Origin pass (needed for CLI/agents). This is intentional.
- **Recommendation:** Keep allow-list strict; do not reintroduce `*`.

### 6. Credential digests compared via store module (Low / positive control)
- **Where:** `credential-store.js`, `server.js` `authenticateToken`.
- **Issue:** No plaintext secret storage observed; digest shape/match checked. Ensure comparison is constant-time inside `credential-store.js` (verify during hardening).
- **Recommendation:** Confirm `digestMatches` uses timing-safe compare; keep 0600/0700 permission assertions.

### 7. Evidence/file serving path handling needs continued confinement checks (Low)
- **Where:** `server.js` evidence/attachment serving routes.
- **Issue:** File names/attachments are validated by patterns in `agency.js` (`ATTACHMENT_NAME_RE`); serving must continue to resolve within evidence root and reject traversal.
- **Recommendation:** Keep `path.resolve` + root-prefix check and name regex tests.

### 8. Auth required for /api/* (positive control) (Low)
- **Where:** `server.js` request gate (`authenticateRequest` before /api handlers).
- **Issue:** None observed; unauthenticated/invalid tokens refused.
- **Recommendation:** Preserve single gate; avoid adding unauthenticated exceptions.

### 9. Gate approval enforces approver scope/role (positive control) (Low)
- **Where:** `agency.js:2683-2715` (`approveGate`).
- **Issue:** None; requires agent + `approve` scope and matching gate/phase/role constraints.
- **Recommendation:** Keep as the model for other mutating actions.

## Verdict
**Acceptable with fixes required.** The API boundary has real strengths (credential digests, origin gate, /api auth, capped bodies, gate-approval scope check). Two high-severity access-control gaps remain: string-caller authority resolution can over-authorize task lifecycle mutations, and the triage endpoint mutates project goal/budget/due/name without role/field authorization. Fix #1 and #2 before treating the API as hardened; #3 is a straightforward cookie hardening.

## Deliverable
- This report: `docs/security-review-agency-api-task-01a50o.md`
- Task: `task_01a50o` (Security review of agency API)
