<!-- office:board-history-record -->
# Security sign-off approval — VentureOS acceptance, BI skeleton, external delivery

- Gate: `security_signoff`
- Date: 2026-12-13
- Approver role: `network_and_security` (agent `ns`)
- Tasks covered: `task_1cwavu`, `task_4uqhrf`, `task_o2m0er`
- Repository read: `/home/venture-os`, working tree at commit `f28423e` (read-only; nothing modified, nothing committed)
- Independence: I produced none of the three deliverables.
- Method: file reads and greps only — no shell, no test run, no build. Every test result
  quoted below is a result **recorded in a file I read**, never one I executed.

| Task | Title | Verdict |
|---|---|---|
| `task_1cwavu` | VentureOS acceptance pass against starter.prompt §18 | **CHANGES REQUESTED** |
| `task_4uqhrf` | VentureOS BI product skeleton on port 7081 | **APPROVED** |
| `task_o2m0er` | VentureOS cross-org delivery client to Foundry/Harbor | **CHANGES REQUESTED** |

---

## task_1cwavu — VentureOS acceptance pass against starter.prompt §18

**Verdict: CHANGES REQUESTED**

**Evidence**

- `docs/acceptance-2026-12-11.md:4-6` states its own sources (the automated suite plus
  live checks) and its own honesty rule ("nothing below is inferred"); the criterion
  table at `:29-55` and the residual list at `:57-67` are the document under review.
- `docs/acceptance-2026-12-11.md:37` (criterion 7, cross-office auth) is corroborated as a
  recorded act by `docs/operations.md:20` ("authentication verified (401 without token,
  200 with)") and the credential handling is in code at
  `internal/config/config.go:75-78` (secrets read from env only).
- Criterion 19 ("approval/policy gates at commitment points",
  `docs/acceptance-2026-12-11.md:49`) resolves to real code:
  `internal/governance/repo.go:113-134` (fail-closed effect resolution) and
  `internal/workorders/repo.go:559-591` (external receivers require an **approved**
  approval of kind `action.restricted.high_impact_external_commitment`).
- Criterion 20 (audit trail, `:50`) resolves to `internal/workorders/repo.go:258-271`
  (`audit_logs` insert) and `:720` (`work_order.deliver_external`), with the append-only
  guard on the event table at `migrations/0009_work_orders.sql:70-79`.
- Criterion 24 (error strings carry no credentials, `:54`) resolves to
  `internal/delivery/client.go:258-259` — a non-2xx receiver response becomes
  `"%s %s: status %d"` (method, path, status) and the token is never interpolated.
- Criterion 16/25 (bounded execution) resolve to `internal/worker/durability_test.go:435`
  and `:481`; criterion 18 to `internal/queue/queue_integration_test.go:306` and
  `internal/server/queue_budget_integration_test.go:11`. The cited test names exist.

**Security notes — what the evidence covers**

Authentication (`internal/server/server.go:140-163`, 401 on missing bearer/cookie),
authorisation (`internal/server/server.go:165-182`, role + API-token scope), CSRF origin
gate (`internal/server/csrf.go:22-35`), body limits and security headers
(`internal/httpx/middleware.go:48-72`), loopback-only binds
(`internal/server/server.go:121,128`), and an unauthenticated admin router that is
loopback-bound by construction — the residual disclosed at
`docs/acceptance-2026-12-11.md:60-61` is accurate, because `AdminAddr()`
(`internal/server/server.go:124-129`) cannot bind off-loopback.

The document is unusually candid: criteria 5/6 are marked "by design", criterion 4 is
marked partial, and six residuals are stated outright (`docs/acceptance-2026-12-11.md:57-67`).

**Security notes — what the evidence does not cover (blocking)**

1. **Criterion 19 is materially incomplete, and the gap is not disclosed.**
   `POST /api/v1/work-orders/:id/deliver` is registered with only an `ActionWrite` gate
   (`internal/server/server.go:275`). The handler (`internal/server/workorders_handlers.go:166-178`)
   fetches the work order and calls `attemptDelivery`, which checks only "not already
   sent" and "receiver is an external org" (`:183-190`). It never checks
   `wo.Status == "issued"`. Work orders are created as `"draft"`
   (`internal/workorders/repo.go:408-414`) and the external-commitment approval gate
   lives **only** in `Transition` (`internal/workorders/repo.go:559-591`). An
   operator-scoped principal can therefore create a draft work order and `POST /deliver`
   it, pushing an unapproved contract to Foundry/Harbor without the approval and without
   the policy evaluation. No test pins the refusal: `internal/server/delivery_integration_test.go:143-203`
   exercises only the issued path.
2. **A cited test does not exist.** Criterion 10 (`:40`) cites
   `TestDuplicateWorkOrderIdempotencyKey`; no such function exists anywhere in the tree
   (the only idempotency tests are `internal/queue/queue_integration_test.go:75`,
   `internal/server/tasks_integration_test.go:33`, `internal/migrations/migrations_test.go:38`).
   The behaviour appears to be covered inside `internal/server/workorders_integration_test.go:13`,
   but a citation that does not resolve is not evidence of the claimed criterion.
3. **The live probe is not reproducible from the tree.** The 401/200 cross-office probe
   (criterion 7) is recorded in two files and I accept it as recorded evidence, but no
   script or test in the repository can re-run it.
4. **The suite result is the document's claim, not mine.** `docs/acceptance-2026-12-11.md:4-5`
   asserts `go test ./...` 113 passed. I ran nothing; this gate takes it as recorded.

**Change required before the gate can be signed**

- Close or disclose finding 1: either make `attemptDelivery` refuse any work order that
  is not `"issued"` (and, for external receivers, require the recorded approved
  `approval_id`), or state the gap as an explicit residual in the acceptance document.
  Add a regression test that `POST /deliver` on a draft work order is refused.
- Correct the criterion-10 citation to a test name that resolves.
- Re-issue the residual list with the above added.

**Residual risk (accepted for now, recorded)**

- Role-based authorisation only; no per-venture ACL (`docs/acceptance-2026-12-11.md:59`).
- Empty API-token scopes fall back to role-only checks (`internal/auth/rbac.go:66-76`).
- VentureOS authenticates to the offices as each office's `owner` principal — full
  privilege, shared trust — because the offices provision no scoped principal
  (`docs/operations.md:20`; the office-side gap is F7 in `docs/audit/security-audit.md:19`).
  Harbor's owner secret was previously printed to journald (F1, `docs/audit/security-audit.md:13`).

---

## task_4uqhrf — VentureOS BI product skeleton on port 7081

**Verdict: APPROVED**

**Evidence**

- `internal/server/bi.go:24-29` — the BI listener binds `127.0.0.1:<BIPort>` only.
- `internal/server/bi.go:33-52` — its own router: recovery, correlation, a strict CSP
  (`:38`), 1 MiB body limit (`:40`), request logging, `no-store` cache headers (`:43-49`),
  and trusted proxies restricted to loopback (`:50-52`).
- `internal/server/bi.go:54-73` — separate product surface: own index, own login,
  own `/api/v1/bi/status`; assets and data sit behind `authMiddleware` → `csrfMiddleware`
  → `UUIDParamMiddleware` → `rbacMiddleware(ActionRead)` (`:61-65`), static assets served
  from the separate `public/bi` subtree (`:67-69`).
- `internal/server/bi_test.go:40-52` — unauthenticated `GET /api/v1/bi/status` returns 401
  and unauthenticated `GET /assets/app.js` returns 401; `:54-81` the same calls succeed
  with an admin token.
- `internal/server/bi.go:87-108` — the status endpoint reports the Phase-6 gate as
  `not_passed` with live PostgreSQL counts, no invented content.
- `deploy/systemd/ventureos-bi.service:18-34` — loopback-only unit, `MemoryMax=256M`,
  `NoNewPrivileges`, `ProtectSystem=strict`, `ProtectHome=read-only`, restricted address families.

**Security notes**

The claim is accurate and, in one respect, better evidenced than the board states: the
task's stated verification was `go build` exiting 0, but `internal/server/bi_test.go`
is the stronger artefact and it covers the security-relevant properties (authentication
on every data route, unauthenticated shell only, gate honesty). The public shell
(`internal/server/public/bi/index.html:29-40`) contains a login form and no data, no
credential and no secret; the only public route is the shell itself, which
`internal/server/bi_test.go:33-38` asserts is intended. The BI product reuses the Studio
staff session realm and login throttle (`internal/server/bi.go:55-58`,
`internal/server/server.go:405-419`) — deliberate, and stated in the code.

**Explicitly partial / out of scope**

- No customer realm, no billing, no signal pipeline, no venture data on this surface
  (`internal/server/bi.go:61-73` registers no other route).
- The office's browser-verification rule for client-visible surfaces is an
  **acceptance-stage** requirement, not this gate; the evidence I read is code and tests.
- I did not run the build or the suite.

**Residual risk**

- Any Studio staff account, including `viewer`, can authenticate to the BI surface.
- The status endpoint discloses Studio record counts (ventures, work orders, signals) to
  any read-role principal (`internal/server/bi.go:102-107`).
- `tableCount` builds SQL by concatenation (`internal/server/server.go:481-484`); it is
  safe only because every call site is a hardcoded literal. Low, but fragile.
- The inline `<script>` in `internal/server/public/bi/index.html:41-70` is allowed solely
  by the CSP hash at `internal/server/bi.go:38`, and no test asserts that the hash still
  matches the file. A drift would silently break the shell (fails closed).

---

## task_o2m0er — VentureOS cross-org delivery client to Foundry/Harbor

**Verdict: CHANGES REQUESTED**

**Evidence**

- `internal/server/server.go:83-86,102` — the delivery client is wired to the seeded
  `foundry`/`harbor` targets with `cfg.FoundryPublicURL` + principal + secret.
- `internal/delivery/client.go:44-56` — the target credential is `principal.secret`,
  sent as the `X-Agency-Token` header (`:234`); `:239-241` sends the work order's
  idempotency key; `:242-244` sends the correlation id.
- `internal/delivery/client.go:219-266` — the error path carries method, path and status
  only; the token and the request body never enter an error string.
- `internal/delivery/client.go:82-100` — the receiver `ownerId` is validated against
  `^[a-z0-9_]{1,32}$` before it is sent, so a caller cannot inject an arbitrary owner.
- `migrations/0012_external_delivery.sql:10-15` — the delivery outcome columns, with a
  CHECK constraint on the status set.
- `internal/workorders/repo.go:667-727` — idempotency at the database: a single
  conditional `UPDATE ... WHERE id=$2 AND external_delivery_status <> 'sent'`
  (`:696-701`), so two concurrent attempts cannot both claim the delivery; a recorded
  `sent` is never overwritten (`:686-688`).
- `internal/server/delivery_integration_test.go:143-203` — issue → delivered, the
  receiver token asserted as `owner.fake-secret` (`:172-174`), retry returning the same
  `external_ref` with **no** second receiver task (`:176-189`), and the attempt present
  in the append-only event history (`:191-202`).

**Security notes**

The claim is accurate as stated for *issued* work orders: delivery goes over the
offices' authenticated `/api/agency/*` surface, the outcome is recorded on the work
order with a constrained status set, and the retry path is idempotent at both the
receiver and the database. Secrets are read from the environment only
(`internal/config/config.go:75-78`), the credential file permissions are recorded at
`docs/operations.md:20`, and delivery errors never carry credentials.

**Findings**

1. **High — `/deliver` bypasses the external-commitment approval gate.**
   `internal/server/server.go:275` gates the route on `ActionWrite` only.
   `internal/server/workorders_handlers.go:166-178` does not require the work order to
   be issued, and `attemptDelivery` (`:183-190`) checks only "not already sent" and
   "receiver is external". The approval and policy gate exists **only** in `Transition`
   (`internal/workorders/repo.go:559-591`, evaluating `PolicyIssueExternal` through the
   fail-closed resolver at `internal/governance/repo.go:116-134`). Work orders are born
   as `"draft"` (`internal/workorders/repo.go:408-414`) and an external receiver may be
   named at creation (`:441-443`).
   *Why it matters:* a write-scoped principal inside VentureOS can push a scope,
   deliverables list and acceptance criteria to a third-party office **without** the
   `action.restricted.high_impact_external_commitment` approval and without the policy
   evaluation that the acceptance document claims at criterion 19. It is an
   authorisation/business-logic bypass (OWASP A01) on the one path that leaves the
   trust boundary. Not Critical: it still requires an authenticated internal principal.
   *Change required:* `attemptDelivery` must refuse a work order whose status is not
   `"issued"` (and, for external receivers, require the recorded approved approval),
   plus a regression test that `POST /deliver` on a draft work order is refused. The
   same fix closes the criterion-19 gap recorded under `task_1cwavu`.
2. **Medium — no transport validation on the delivery base URL.**
   `internal/config/config.go:73-74` reads `FOUNDRY_PUBLIC_URL` / `HARBOR_PUBLIC_URL`
   from the environment with no scheme or host check, while
   `internal/delivery/client.go:234` puts `principal.secret` in a request header. A
   plain-HTTP non-loopback target would carry the office owner token in cleartext.
   *Change required:* validate the scheme at config load — `https` only, or `http`
   permitted solely for loopback hosts — and refuse to start otherwise.
3. **Low — the receiver project cache is in-process and name-matched.**
   `internal/delivery/client.go:63-64,170-216` caches the receiver project id per slug
   and re-lists by name after a restart; the first name match wins. Two same-named
   projects on a receiver would be ambiguous. Noted, not blocking.

**Not verified**

- The board's "112 tests pass" for this task and the acceptance document's "113" do not
  agree, and neither number is tied to a per-task artefact I could read.
- "Browser-verified the Work Orders view" has no artefact in the repository I read; the
  Work Orders view lives in `internal/server/public/app.js`, which I did not open.
- I did not run the suite.

**Residual risk**

- VentureOS authenticates to the offices as each office's `owner` principal (full
  privilege) because the offices provision no scoped principal (`docs/operations.md:20`,
  F7 in `docs/audit/security-audit.md:19`). The offices' own audit lists further
  unremediated findings outside VentureOS's control (F1–F6, F8–F11,
  `docs/audit/security-audit.md:13-24`).

---

## Gate readiness

- **`task_1cwavu` — gate cannot be signed on this evidence.** Criterion 19's evidence
  omits a commitment point that has no gate (`POST /deliver` on a non-issued work
  order), the residual list does not disclose it, and the criterion-10 citation does not
  resolve. Both are fixable without touching the delivered behaviour of criteria 1-25.
- **`task_4uqhrf` — the gate can be signed on this evidence.** Every route that exposes
  data or assets is behind authentication, CSRF and RBAC, asserted by
  `internal/server/bi_test.go:40-81`; the listener is loopback-only
  (`internal/server/bi.go:28`); the unit is hardened
  (`deploy/systemd/ventureos-bi.service:18-34`). The browser check remains an
  acceptance-stage obligation for the client-visible surface, outside this gate.
- **`task_o2m0er` — the gate cannot be signed on this evidence.** Finding 1 is a
  High-severity authorisation bypass on the external delivery path and must be closed
  before an external contract can be committed without an approved governance act;
  finding 2 is a one-line configuration guard. Once both are closed with regression
  tests, the remaining evidence for this task (idempotent record, append-only event
  history, credential redaction in errors) is adequate.

No code was changed, no commit was made, and nothing was pushed by this review.
