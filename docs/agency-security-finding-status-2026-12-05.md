# Agency API security findings — status record

This status record closes the agency API security review dated 2026-12-05; it was signed on
2026-12-06. It draws on two source documents: `docs/security-review-agency-api-2026-12-05.md`
(findings SEC-01 to SEC-13, 0 Critical / 4 High / 5 Medium / 4 Low) and
`docs/agency-security-review.md` (findings F-01 to F-20, 5 Critical / 4 High / 9 Medium / 2 Low).
Every row was re-verified against the current source, not against the reviews' own conclusions: the
code read for each verdict was `server.js` (credential guard, scope matrix, origin gate, body
reader, route handlers, console cookie), `agency.js` (task write path, project stage path,
acceptance path, decision path), `project-pipeline.js` (stage machine and acceptance guard),
`static-files.js` (static containment), and `public/app.js` (console rendering). Severity is the
severity the source finding carries. Status is one of: fixed, still open, accepted risk, not
reproducible. Evidence cites the line that carries the fix, or the line that still carries the
defect. No request was made against a running office and no harness was executed by this role.

office:board-history-record

| Finding | Source | Severity | Status | Evidence (file:line) | Note |
|---|---|---|---|---|---|
| SEC-01 | security-review-agency-api-2026-12-05.md | High | fixed | agency.js:3350 | cancelTask refuses unless the caller owns the task, carries its role, or is office authority; the activity line records the caller id (agency.js:3363). |
| SEC-02 | security-review-agency-api-2026-12-05.md | High | fixed | agency.js:2186 | advanceTask asks mayAdvanceTask first and answers not_the_executor; the gate branch stays behind that check. |
| SEC-03 | security-review-agency-api-2026-12-05.md | High | fixed | agency.js:2532 | the catch-all is replaced by STATUS_AUTHORITY: work states need the executor or the owning role, office states need office authority. |
| SEC-04 | security-review-agency-api-2026-12-05.md | Medium | fixed | agency.js:1840, project-pipeline.js:246 | the verifier comes from the authenticated caller, not the body; the guard also refuses an acceptor that produced any delivery of the project or verified the criteria. |
| SEC-05 | security-review-agency-api-2026-12-05.md | Medium | fixed | agency.js:1725 | the checklist write asks the pipeline who may accept, and defaults to merge when a verified criterion already exists. |
| SEC-06 | security-review-agency-api-2026-12-05.md | Medium | fixed | agency.js:1697, agency.js:1917, server.js:4249 | the triage is one act judged before it is written: authority, typed checklist and stage verdict first, then the checklist, the metadata and the stage (agency.js:1697); the route writes nothing itself and enters the same door (server.js:4249, agency.js:1917), so a plain checklist write and a triage cannot drift apart. Proved by tools/api_trust_boundary_test.js. Closed 2026-12-13 — see docs/security-findings-sec-06-sec-08-closed-2026-12-13.md. |
| SEC-07 | security-review-agency-api-2026-12-05.md | Medium | still open | agency.js:1510, project-pipeline.js:344 | createProject takes no caller at all, and registered-to-triaged, triaged-to-planning and planning-to-delivering carry no role check. |
| SEC-08 | security-review-agency-api-2026-12-05.md | Medium | fixed | agency.js:3633, agency.js:3653, server.js:4573 | requestedBy is derived from the principal the office authenticated and a name in the body is ignored (agency.js:3633, agency.js:3653); the route admits only the owner and the office lead and refuses every other board-scoped principal with role_denied (server.js:4573). Proved by tools/api_trust_boundary_test.js. Closed 2026-12-13 — see docs/security-findings-sec-06-sec-08-closed-2026-12-13.md. |
| SEC-09 | security-review-agency-api-2026-12-05.md | Low | fixed | agency.js:2666 | a bare string resolves to the scopes that role really holds; an unknown name resolves to no scopes and cannot approve. |
| SEC-10 | security-review-agency-api-2026-12-05.md | Low | fixed | server.js:204 | first start prints the path of the 0600 secret file and the command to read it, never the secret. |
| SEC-11 | security-review-agency-api-2026-12-05.md | Low | still open | server.js:357, server.js:4191 | the console cookie still carries no Secure attribute, and the console HTML still sets no X-Frame-Options and no frame-ancestors policy. |
| SEC-12 | security-review-agency-api-2026-12-05.md | Low | still open | server.js:228-259 | every presented token is hashed and compared, with no consecutive-failure count, no refusal and no lockout. |
| SEC-13 | security-review-agency-api-2026-12-05.md | High | fixed | agency.js:3126 | the patch path asks mayWriteTask before it reads the patch, and a rename is written to the activity trail (agency.js:3294). |
| F-01 | agency-security-review.md | Critical | fixed | server.js:3026, server.js:3040, server.js:10 | the wildcard origin is replaced by an allow-list, every /api/ path passes the credential guard, and the default bind is loopback. |
| F-02 | agency-security-review.md | Critical | fixed | server.js:3518 | the approver must be an agent holding approve, and a body role that differs from the caller's matrix role is refused. |
| F-03 | agency-security-review.md | Critical | fixed | agency.js:2444, agency.js:2469 | done outside the review lane is refused, and acceptance in the lane requires the phase gate to be approved. |
| F-04 | agency-security-review.md | Critical | fixed | server.js:3099 | goal and description are rendered as quoted data inside a labelled untrusted block, and the route needs control scope or the owner. |
| F-05 | agency-security-review.md | High | fixed | server.js:1335, server.js:1357 | board values reach the ticker prompt only inside the untrusted-data block, quoted by asData. |
| F-06 | agency-security-review.md | Critical | fixed | server.js:4076, server.js:4090 | client setup needs the re-pair scope, and any change to the token or the chat id needs a single-use confirmation code. |
| F-07 | agency-security-review.md | High | fixed | server.js:4168 | the answer is attributed to the authenticated caller; the body field is ignored. |
| F-08 | agency-security-review.md | High | fixed | server.js:3137 | the budget and stop routes need the control scope, which the owner token and the console session do not hold. The values themselves are still not clamped to a configured ceiling. |
| F-09 | agency-security-review.md | High | fixed | static-files.js:69 | the path must decode inside a try, and containment is tested with path.relative, so a sibling directory sharing the root's name prefix is refused. |
| F-10 | agency-security-review.md | Medium | fixed | static-files.js:73, static-files.js:76, static-files.js:97 | dotfile components are refused, the extension is allow-listed, and the real path is re-checked against the real root. |
| F-11 | agency-security-review.md | Medium | fixed | server.js:1828, server.js:1855 | an oversize declaration is refused before a byte is read, bytes are counted as they arrive, and the answer is 413 rather than a socket reset. |
| F-12 | agency-security-review.md | Medium | fixed | agency.js:1216, agency.js:2009 | the estimate must be finite and inside 0.25-200 hours; the create path refuses it otherwise. |
| F-13 | agency-security-review.md | Medium | fixed | agency.js:2595, agency.js:1211 | the status must come from the fixed vocabulary, and an unknown status is refused. |
| F-14 | agency-security-review.md | Medium | fixed | agency.js:1995, agency.js:2004 | the project and sprint must exist, the sprint must belong to the project, and the role must be on the roster and eligible for the phase. |
| F-15 | agency-security-review.md | Medium | fixed | public/app.js:949 | the goal reaches the page through esc(); the console front end was rebuilt and the raw interpolation is gone. |
| F-16 | agency-security-review.md | Medium | fixed | public/app.js:982 | the activity, journal and delegation feeds render every API-derived value through esc(). |
| F-17 | agency-security-review.md | Medium | fixed | agency.js:3097, agency.js:2872 | a read derives escalation levels and the standup in memory only; only an explicit POST persists a standup. |
| F-18 | agency-security-review.md | Low | still open | server.js:3040 | the mutation trail now logs method, path, principal and status (server.js:3049), but no per-IP rate limiter guards any route. |
| F-19 | agency-security-review.md | Low | still open | server.js:36, server.js:1436 | OPENCODE_BIN is still environment-controlled, and the CLI still runs as the server user with cwd /home/opencode and no privilege drop. |
| F-20 | agency-security-review.md | Medium | fixed | agency.js:2084 | an explicitly chosen owner passes the same eligibility filter as auto-assign: no managers, phase-eligible only. |

The office's own checks are run by the Orchestrator with this command line:

node /home/opencode/virtual-office/tools/agency_rules_test.js && node /home/opencode/virtual-office/tools/agency_transition_test.js && node /home/opencode/virtual-office/tools/service_drift_check.js

the Orchestrator ran the command; its real output is recorded in the board deliverable summary for task_3y8r82.

## Sign-off

Sign-off: not approved — Network and Security, 2026-12-06.

- SEC-06 blocks: a refused triage transition still leaves the budget, goal and name written on disk.
- SEC-07 blocks: project registration and the first three stage transitions have no role ownership, so the RACI stops at the project board's first stage.
- SEC-08 blocks: a decision raised to the owner still carries caller-supplied attribution, so the owner is shown an unverified name.
- SEC-11 blocks: the console session cookie can travel in clear and the console page can be framed.
- SEC-12 blocks: credential verification has no failure count and no lockout.
- F-18 blocks: there is no rate limit on any route, so abuse and intrusion are unbounded.
- F-19 blocks: the agent CLI path is still environment-controlled and the service still runs with the owner's own authority.

Amended 2026-12-13: SEC-06 and SEC-08 are closed — see
`docs/security-findings-sec-06-sec-08-closed-2026-12-13.md`. The sign-off above stands
as not approved: SEC-07, SEC-11, SEC-12, F-18 and F-19 are open, and the Deployment
`security_signoff` gate therefore stays closed for the work behind it.

## Residual risk

- **SEC-06 — triage writes before the verdict.** Closed 2026-12-13: the transition verdict is
  taken before any write, the metadata write moved inside the transition, and the route enters
  the office's one authorised write path. Evidence and proof:
  `docs/security-findings-sec-06-sec-08-closed-2026-12-13.md`.
- **SEC-07 — the first three project stages have no role ownership.** Needs an acting role passed
  into project creation and into the triage, plan and deliver transitions, refused unless it matches
  the stage owner in the RACI.
- **SEC-08 — decision attribution is caller-supplied.** Closed 2026-12-13: requestedBy is derived
  from the authenticated caller and the route is narrowed to the roles allowed to ask the owner.
  Evidence and proof: `docs/security-findings-sec-06-sec-08-closed-2026-12-13.md`.
- **SEC-11 — the console cookie and the console page.** Needs Secure on the session cookie where the
  public origin is https, and X-Frame-Options DENY plus a frame-ancestors 'none' policy on the
  console HTML.
- **SEC-12 — no lockout on credential verification.** Needs consecutive failures counted per
  principal, a refusal after a threshold, and the refusal recorded without the presented value.
- **F-18 — no rate limiting.** Needs a per-IP limit on mutating routes; the mutation trail is in
  place, the limiter is not.
- **F-19 — the agent CLI is invoked with the service's own authority.** Needs OPENCODE_BIN pinned to
  a non-writable path and the service running as an unprivileged user.
