# Agency API Security Review (Review phase)

**Scope:** `server.js` HTTP layer, the credential/scope boundary, static file handler, and the JSON state/audit path.  
**Method:** static code reading only — no live requests sent, no server code modified for this document.  
**Re-baseline:** extends `docs/agency-security-review.md` (20 findings) and `docs/agency-requirements.md` §3/§4.

## Scope and method

This document is the Review-phase artifact for the `security_signoff` gate. It records the **current** security posture of `server.js` after the identity rework, the body/date/gate hardening, and the prompt-injection sanitisation, rather than replaying every legacy finding. Where a legacy `F-xx` is referenced, the full trigger and fix are in the deep review; this document records status, residual risk and owner.

## Risk summary

No Critical findings are open: every legacy Critical (F-01, F-02, F-03, F-04, F-06) has been mitigated at the API boundary. Risk is concentrated in two remaining surfaces: (a) the static-file resolver, and (b) unclamped availability/cost settings plus residual unverified front-end sinks. The `security_signoff` gate is therefore **eligibly grantable once the single High item below is closed**; Medium items may ship as tracked follow-ups only with explicit risk acceptance.

Open findings: **7 total — 1 High, 4 Medium, 2 Low.**  
Mitigated or materially reduced: 13 of 20 legacy findings (`F-01, F-02, F-03, F-05, F-06, F-07, F-12, F-13, F-14, F-17, F-20`, plus `F-04` and `F-15/F-16` materially reduced).  
Static audit depth: single-threaded loopback service; no request issued, no runtime crash asserted.

## Findings by category

### Auth and secrets — no open Critical
- Every `/api/*` route runs behind exactly one credential guard (`server.js:2225-2231`, `authenticateRequest`, `authenticateToken`); tokens are `id.secret`, only the SHA-256 digest is stored (`state/credentials.json`, mode 0600 inside a 0700 dir, `assertCredentialPermissions`).
- Shared-secret compare is length-checked then `timingSafeEqual` (`server.js:259-288`); scopes are matrix-role derived, not caller-supplied (`SCOPE_BY_MATRIX_ROLE`, `hasScope`/`denyScope`).
- Owner console sessions are minted only for a proven owner credential and only on a loopback bind (`mintConsoleCookie`, `isLoopbackBind`); default bind is `127.0.0.1` (`HOST`, `server.js:11`).
- **Open:** `OPENCODE_BIN` is env-controlled and the service runs with the executing user's privileges (`F-19`, Low). Pin to a root-owned, non-writable path or run the service as an unprivileged user.
- **Open:** no HTTP-level per-IP/per-principal rate limiting on mutating routes (`F-18`, Low — see Audit).

### CORS and origin
- Wildcard CORS is removed: foreign `Origin` is refused with 403 before auth runs; allow-listed origins get echoing headers and `Vary: Origin` (`server.js:2206-2220`, `CORS_ALLOW_LIST`).
- Preflight answering and the origin check happen on every request; non-browser callers without `Origin` (curl, agent runtime) are unaffected.
- **Open:** none beyond operator management of `AGENCY_CORS_ORIGINS`.

### Resource protection (capacity, gates)
- Capacity/format/result hardening landed: `estimateHours` is finite and clamped (`validEstimate`, `MAX/MIN_ESTIMATE_HOURS`); task roles must exist in `ROSTER` and be phase-eligible; explicit `ownerId` assignment uses the same eligibility filter as auto-assign (`F-12, F-14, F-20`).
- `setTaskStatus` uses a fixed status vocabulary and the transition table; `done` is reachable only via the terminal phase or `review` acceptance (`F-13`, requirements §1).
- `advanceTask` enforces phase gates; `approveGate` is phase-scoped (next-phase gate must match caller) and records approver role, agent id and timestamp (`agency.js:1181-1223`, `server.js:2654-2677`). Identity is derived only from the authenticated caller; a body-supplied `role` that differs from the caller's matrix role is refused as `role_mismatch`.
- **Open:** autonomy budgets are authenticated under `control` scope, but values are not clamped to ceilings and the kill-switch is file-based (`F-08`, Medium). Add ceilings (`AUTONOMY.dailyTokenBudget` etc.) and keep the kill switch local-only plus audit it.

### Input validation
- Domain inputs validated at the engine boundary: estimate clamping, sprint/project matching, role eligibility, status vocabulary, deliverable-required completion.
- Prompt injection hygiene: caller text is rendered as quoted data with control chars stripped, whitespace collapsed and length-capped (`asData`, `server.js:559-566`); tick prompt places it under `BEGIN UNTRUSTED DATA`, including goal/description (`server.js:2287-2295`).
- **Open:** body limit is still enforced only after buffering and via `req.destroy()` without a response (`readJsonBody`, `server.js:1477-1488`) — silent socket resets instead of 413 (`F-11`, Medium). Enforce `Content-Length` first, count as bytes arrive, respond 413.
- **Open:** static path handling (see below) is an input-validation gap, not only static-file security.

### XSS / DOM
- Most API-derived board values are now rendered via `esc()` / `el()` text nodes in `public/index.html` (line ~1709 uses `el('div', null, "Goal: ...")`, and `logFeed` builds text nodes, not string interpolation).
- **Residual (Medium):** confirm every renderer of activity/decision/delegation text uses the escape path; legacy note (`F-15, F-16`) stays in effect until an exhaustive sink check lands. Scanner candidate: inline handlers, raw `innerHTML` template literals around lines with API values.

### Persistence
- Atomic write via tmp+rename (`agency.js:save()`); private state dir (0700) and credential file (0600) enforced at startup; load is non-destructive with parse-failure handling.
- Read-side writes eliminated: `GET /api/agency/state` calls `currentStandup()` (pure read) and `standup()` is only on `POST /api/agency/standup`; escalation level derivation's save-on-read was removed in the fix set (`F-17`).
- **Open (Low):** journal and state rotation/backups are outside this pass; persistence-migration `schemaVersion` remains an open decision (`requirements` §5).

### Audit and logging
- Append-only activity journal carries task status, gate approvals (role + timestamp), escalations, delegation spawn/reap; `activity/stream` SSE and journal reads are read-only (`server.js:2533-2559`).
- Every mutating HTTP request is traced via `logMutation` with method, path, principal and resulting status (`server.js:406-418`); token and body are deliberately excluded from the log line.
- Decisions record `answeredBy` derived from the authenticated caller (no body-supplied attribution), plus `answeredVia` (`F-07`).
- **Open:** mutation trail is console-level only (not persisted as an HTTP audit), and no rate limiting exists per IP or principal (`F-18`). Add per-IP limits on mutating routes and a durable mutation ledger.

## Mitigations already implemented (per code)

1. Default bind `127.0.0.1`, env override, loopback migration support (`HOST`); `HOST` default is no longer `0.0.0.0`.  
2. One credential guard for all `/api/*` paths; digest storage; constant-time compare; 0600/0700 enforcement.  
3. Origin allowlist with echo, preflight, `Vary` — wildcard CORS gone.  
4. `/api/client/setup` is `re-pair`-scoped, token changes require a server-console confirmation code; `/api/client/decision/answer` derives identity from the caller.  
5. Gate approval is identity-derived, phase-scoped, role-vocabulary validated and never caller-role forgable.  
6. Gate bypass closed for `status`: vocabulary + transition table + `advanceTask` gate checks.  
7. Domain input validation for estimates, roles, project/sprint relationships, and eligible-owner assignment.  
8. Static/markup hygiene: `asData` for prompts, `esc()`/`el()` for board text sinks.  
9. Read/write split on standup (read no longer persists; escalation levels do not save on read).  
10. Mutation tracing and daily-standup call recorded from server cadence rather than read side effect.

## Open items (ordered by risk)

1. **High — static handler:** `decodeURIComponent(pathname)` inside the request handler can throw an unhandled `URIError` (`/%`) and containment is only a `startsWith(ROOT)` prefix test which admits sibling dirs such as `public-backup/`; `fs.readFile` follows symlinks and serves unknown types as `text/plain` (`server.js:3197-3212`, `F-09, F-10`). Fix: try/catch around decode returning 400; containment via `path.relative(ROOT, realpathSync(filePath))` and deny any result starting `..`, `path.isAbsolute` or empty; extension allow-list; deny dotfiles.  
2. **Medium — body limit:** `readJsonBody` destroys the socket after buffering (>1 MB) with no 413 (`F-11`).  
3. **Medium — autonomy budgets:** clamp at configured ceilings and audit `stop`/`start` ( `F-08`).  
4. **Medium — XSS:** final sink audit of `public/index.html`.  
5. **Low — staff/CLI:** pin/binary-hardening or unprivileged execution (`F-19`); add per-IP and per-principal mutation rate limits plus durable mutation audit (`F-18`).  
6. **Low/Open decision:** how journal contents and state are version-controlled relative to code deliverables and schema migration (`requirements` §5).

## Recommendation checklist

- [ ] Harden static handler as above and add traversal/XSS regression tests.
- [ ] Fix `readJsonBody` to enforce 413 at `Content-Length` and on streaming overflow.
- [ ] Clamp autonomy budgets, audit stop/start, record actor.
- [ ] Complete exhaustive XSS sink check across all API-derived values in `public/index.html`.
- [ ] Run `node --test` (B1-B9, status transition table) and `tools/sop-consistency-check.js` (262 checks) green.
- [ ] Keep `security_signoff` closed if static-handler item remains open.
- [ ] Only an agent principal holding `approve` for `network_and_security` or `security_operations_soc` may sign `security_signoff` (`agency.js:1181-1223`).
- [ ] Re-run this review against the patched build (`server.js`, `agency.js`, `public/index.html`) and record the verdict here.

## Owner sign-off fields

| Field | Value |
|---|---|
| Reviewer name |  |
| Matrix role (`network_and_security` / `security_operations_soc`) |  |
| Date |  |
| Gate ID / task ID | `security_signoff` /  |
| Decision (`approve` / `approve-with-follow-ups` / `reject`) |  |
| Blocking items accepted or waived |  |
| Notes |  |

## Definition of done

The office may call this review complete only when all of the following hold:

1. Every open High is closed (static handler hardened) and Mediums are either closed or risk-accepted on the signed form above.  
2. Legacy or new findings do not contradict the mitigation list in this document; any new sink/endpoint is checked and added to the deep review.  
3. Full regression suite is green (`node --test`) and `tools/sop-consistency-check.js` green (262 checks), including the new traversal, oversized-body and injection tests.  
4. `security_signoff` is recorded on the relevant task with approver role, approver agent identity and timestamp, derived solely from the authenticated caller.  
5. No live request to the production service made during review (this doc records that none was).  
6. Owner sign-off fields are fully populated and filed.
Return value: <file_writing_result>success