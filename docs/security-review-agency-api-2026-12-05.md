# Security review — the office HTTP API

- **Role:** Cyber Security Engineering (network_and_security), delegated as `security-auditor`
- **Task:** "Security review of agency API" — network_and_security, Review phase
- **Date:** 2026-12-05
- **Type:** read-only source review. No source file was changed by this task; this document is the
  only file it changed, and every fix it names is a separate board task.

**Reviewed:** `server.js` — the credential guard (`authenticateRequest`, `authenticateToken`), the scope
matrix (`SCOPE_BY_MATRIX_ROLE`, `OWNER_TOKEN_SCOPES`, `CONSOLE_SCOPES`), the origin gate, the console
session mint, the request body reader, and every `/api/*` route registration. `agency.js` — the board
task write path (`createTask`, `assignTask`, `advanceTask`, `setTaskStatus`, `updateTask`, `cancelTask`,
`approveGate`), the project stage transitions, and the decision path. `credential-store.js` and
`tools/agency_credentials.js` — the credential rule and its CLI. `task-id.js` — the shape and derivation
of a task id, with `tools/task_id_test.js` read for the semantics the office intends of it. Read only to
verify a specific claim: `deliverable-ref.js`, `project-pipeline.js`, `client.js`, `static-files.js`.

**Out of scope:** the console front end, the tunnel and edge configuration, CI, the Foundry and Harbor
MCP servers, dependency CVEs, and the office's other check harnesses (none were executed). No request was
made against a running office and no exploit was attempted — every statement below comes from the source.

# Findings

**13 findings: 0 Critical, 4 High, 5 Medium, 4 Low.**

## High

### SEC-01 — `cancelTask` ignores its caller: any authenticated principal can delete any task
**Where:** `agency.js:3054-3067` — `cancelTask(taskId, caller = null)` never reads `caller`; reached
from `server.js:3578-3582` (`DELETE /api/agency/task/:id`), which has no scope check.
**Risk:** any principal that clears the `/api/` credential guard — including a roster agent holding only
`board` — can irreversibly delete any task not in `in_progress` or `review`, together with its
escalations (`agency.js:3062-3063`). No owner check, no role check, no scope check. The audit line
always says "Orchestrator" (`agency.js:3064`), so the record misattributes who removed the work.
**Remedy:** refuse unless the caller holds `control`, or is the task's owner or the PO; record `c.id`
in the activity line.

### SEC-02 — `advanceTask` ignores its caller: any authenticated principal can move and close any task
**Where:** `agency.js:2042-2115` — `advanceTask(taskId, caller = null)` never reads `caller`; reached
from `server.js:3499-3513` (`POST /api/agency/advance`), which has no scope check.
**Risk:** advancing walks the task through the phases, clears the owner (`agency.js:2111`) and sets the
task to `done` at the last phase (`agency.js:2085`) once a deliverable exists. A low-privilege agent can
advance another role's task past its owner and close it. The two gates are still honoured
(`agency.js:2098`), so the gate rule survives — the ownership rule does not exist.
**Remedy:** require the caller to be the executor, the orchestrator, or the target phase's role;
return `not_the_executor` otherwise, and keep the gate check where it is.

### SEC-03 — the status write path has an unguarded catch-all: any principal can write any status
**Where:** `agency.js:2305` — `checkStatusTransition` returns `{ ok: true, move: 'status_write' }` for
every transition it does not name explicitly; reached through `agency.js:2346-2357` and
`server.js:3603-3606` (`POST /api/agency/task/:id/status`).
**Risk:** `done`, `review` and the review lane each carry a role check (`agency.js:2230-2239`,
`2284-2293`, `2300-2302`). Every other status — `backlog`, `ready`, `in_progress`, `blocked`,
`cancelled` — falls through unchecked, so any authenticated principal can take another role's task into
`ready` for itself, cancel another role's work, or re-block and un-block tasks to move the escalation
clock. `cancelled` is a soft delete and reaches the same data loss as SEC-01.
**Remedy:** replace the catch-all with an explicit table — work states require the executor or the
owning role; `backlog`, `blocked` and `cancelled` require the orchestrator, the PO or the owner.

### SEC-13 — the task patch path rewrites any task's ownership fields without a role check
**Where:** `agency.js:2852-3052` — `updateTask(taskId, patch, caller)` checks only that a caller exists
(`agency.js:2855-2856`); the title, description, deliverable, attachment list, sprint and role are
written with no owner or role check (`agency.js:3010-3013`, `3030-3033`, `3041-3043`), and a changed
role returns the task to the unassigned pool with its owner cleared (`agency.js:3046-3049`); reached
from `server.js:3583-3600` (`PATCH /api/agency/task/:id`), which has no scope check.
**Risk:** any principal that clears the `/api/` credential guard — including a roster agent holding only
`board` — can rewrite another role's task: rename it, hand it to a different role, move it to another
sprint, and strip its owner, which puts the work back in the unassigned pool for whoever comes next
(`agency.js:3046-3049`). The title is one of the four fields a task id is minted from
(`task-id.js:38-42`) and the id is frozen at mint time (`agency.js:1889-1894`,
`tools/task_id_test.js:125-155`), so a rename leaves a published id quoting work that no longer carries
that name — and the rename writes no activity line, so the change is not on the record. The same route
also carries the status write SEC-03 describes (`agency.js:2999-3008`).
**Remedy:** refuse the patch unless the caller is the task's owner, the owning role, the Product Owner
or a holder of `control`; record a rename in the activity trail.

## Medium

### SEC-04 — the self-acceptance guard is fed caller-supplied evidence attribution
**Where:** `server.js:3877-3883` passes `body.metBy` and `body.verifiedBy` into
`agency.verifyCriterion`; `agency.js:1694-1720` stores them; the guard reads them at
`project-pipeline.js:289-301` and `310-321` through `wouldSelfAccept` (`project-pipeline.js:181-184`).
**Risk:** P7 says the role that produced the evidence may not accept it, and the set of producing roles
is derived from `c.metBy` — which the caller chooses. A producer can accept its own work by leaving
`metBy` empty or pointing it at another role's task; the guard then sees no producer and passes. The
`verifiedBy` field written beside the verdict (`agency.js:1716`) is also caller-supplied, so the audit
trail of who verified a criterion is forgeable.
**Remedy:** derive `metBy` server-side from the tasks linked to the criterion, and take `verifiedBy`
from `req.agencyCaller.id` — ignore both body fields.

### SEC-05 — the acceptance checklist can be rewritten by any authenticated principal
**Where:** `server.js:3815-3825` (`POST /api/agency/project/:id/acceptance-criteria`) has no scope or
role check and calls `agency.setAcceptanceCriteria` (`agency.js:1596-1606`) or
`agency.mergeAcceptanceCriteria` (`agency.js:1622-1637`).
**Risk:** the typed checklist is the contract acceptance is judged against (P2), and this route lets
any principal replace it — criteria dropped, weakened or substituted. The default path is the worse one:
`merge` applies only when the body asks, and `normaliseCriterion` resets `met`, `metBy` and `evidence`
(`project-pipeline.js:165-173`), so a replacement silently wipes criteria that were already verified —
the exact loss the `merge` flag was added to prevent. An empty checklist is refused
(`project-pipeline.js:140-141`).
**Remedy:** restrict the route to the roles that may accept (PO, client), and default to `merge` when
the project already carries a verified criterion.

### SEC-06 — the triage route persists budget, goal and criteria before the transition is authorized
**Where:** `server.js:3786-3804` — `setAcceptanceCriteria` is saved at `server.js:3788`; `goal`,
`budgetHours`, `dueAt` and `name` are written and saved at `server.js:3795-3799`; only then is the
transition attempted at `server.js:3803` (`agency.js:1532-1590`).
**Risk:** the write happens before the verdict. When the transition is refused the 400 is returned
*after* the change is already on disk, so a caller who cannot move the stage has still changed the
project's budget or goal. A refused transition must leave nothing behind.
**Remedy:** run the transition verdict first, or move the metadata write inside `transitionProject` so a
refused transition writes nothing.

### SEC-07 — the first three project stages have no role ownership, and registration is open
**Where:** `project-pipeline.js:256-336` — `canTransition` role-checks only `acceptance`, `done` and
`acceptance -> planning`; `registered -> triaged`, `triaged -> planning` and `planning -> delivering`
carry no role check. Project creation has no caller at all: `server.js:3681-3696` →
`agency.js:1483-1519`.
**Risk:** against the RACI (Registration — owner, Triage — Product Owner, Planning — PO +
Orchestrator), any authenticated principal can register a project and triage and plan it. The role
model holds on the task board and on acceptance, and stops at the project board's first three stages.
**Remedy:** pass `actingRole` into `createProject` and the triage/plan transitions and refuse unless
the stage owner matches, as the `ratify` route already does (`server.js:3900-3903`).

### SEC-08 — a decision raised to the owner carries caller-supplied attribution
**Where:** `server.js:4098-4102` → `agency.js:3107-3136`; `requestedBy: requestedBy || 'Orchestrator'`
(`agency.js:3122`) comes from the request body.
**Risk:** the route's `board` scope check (`server.js:4099`) is satisfied by every roster agent, because
`resolvePrincipal` grants `board` to all of them (`server.js:229`). Any agent can raise a strategic
decision into the owner's channel under any name — the owner's, the Orchestrator's, another role's —
and the owner is shown an unverified attribution. The content is escaped before it reaches Telegram
(`client.js:242-251`), so this is an integrity problem, not an injection one.
**Remedy:** take `requestedBy` from `req.agencyCaller.id`/`name` and ignore the body field; narrow the
route to the roles allowed to ask the owner.

## Low

### SEC-09 — `_asCaller` treats any bare string as an approver
**Where:** `agency.js:2404-2410` — a string caller becomes `{ kind: 'agent', matrixRole: caller,
scopes: ['approve', 'board'] }`, which `approveGate` accepts (`agency.js:2412-2417`).
**Risk:** latent, not reachable from the API today — the HTTP layer always passes the resolved
principal object (`server.js:3474`, `3502`, `3586`, `3606`). But any internal caller that passes a role
name is silently granted gate-approval authority.
**Remedy:** delete the string branch, or map a string to a scope-less caller `approveGate` will refuse.

### SEC-10 — the owner credential is printed to the process log on first start
**Where:** `server.js:204-211` — `console.log('[auth]   ${secret}')`.
**Risk:** the plaintext owner secret lands in stdout and in whatever collects it. Service logs are
usually readable and retained more widely than the 0600 secret file (`credential-store.js:137-140`), which
is the one place the office deliberately keeps it.
**Remedy:** print the path and the instruction to read it (`cat ~/.config/virtual-office/owner.secret`)
instead of the secret.

### SEC-11 — the console cookie has no `Secure` attribute and the console page has no frame protection
**Where:** `server.js:362` — `HttpOnly; SameSite=Strict; Path=/`, no `Secure`; `server.js:4140-4164` —
the console HTML carries only a content type and `Cache-Control`, no `X-Frame-Options` and no
`Content-Security-Policy`.
**Risk:** over any plaintext path the session cookie can travel in clear, and the console can be framed
by a same-site page. `HttpOnly` and `SameSite=Strict` are already set and limit the exposure.
**Remedy:** add `Secure` when the public origin is https; serve the console HTML with
`X-Frame-Options: DENY` and `Content-Security-Policy: frame-ancestors 'none'`.

### SEC-12 — no rate limit or lockout on credential verification
**Where:** `server.js:233-264` — every presented token is hashed and compared, and a mismatch is
answered with a plain 401.
**Risk:** unlimited verification attempts. The secret is 32 random bytes (`server.js:171`,
`tools/agency_credentials.js:114`), so guessing is infeasible; this is defence in depth, not an
exploitable weakness on its own.
**Remedy:** count consecutive failures per principal, refuse after a threshold, and record the refusal
without the presented value.

---

# Open questions — needs verification

- **Is a roster agent a trusted principal by design?** SEC-01 to SEC-03 and SEC-13 are rated on the
  reading that a roster agent is *not* fully trusted, which the scope matrix implies. If every
  provisioned agent token is equivalent to the owner's, these are hygiene findings rather than
  vulnerabilities. The code does not settle it.
- **Is the public origin HTTPS-only?** The tunnel configuration was not read, so whether the missing
  `Secure` cookie attribute (SEC-11) is exploitable depends on a file outside this review.
- **Runtime behaviour was not observed.** Every statement here is from reading the source; the office's
  own harnesses (`tools/tool_auth_test.js`, `tools/body_cap_test.js`) were not run.
- **Credential distribution was not reviewed.** Whether roster agents hold each other's tokens in
  practice — the blast radius of one leaked agent token — could not be confirmed.

# Checked and correct

- **The auth guard refuses an unauthenticated request.** `server.js:3045-3051` guards every `/api/*`
  path before any route body runs and answers 401 in the office's error shape; a bad `X-Agency-Token`
  never falls back to the console cookie (`server.js:283-299`), so a broken header cannot be downgraded
  to a weaker credential.
- **The scope matrix maps each matrix role to its own scope.** `server.js:113-123`, `server.js:229`:
  the four approver roles hold `approve`, `devops_sre` and `orchestrator_lead` hold `control`, every
  agent holds `board`. It agrees with the gate approvers (`agency.js:115-126`) and is re-checked per
  gate at `agency.js:2452`. The route checks are correct — `approve` (`server.js:3519`), `control`
  (`server.js:3142`, `3209`, `3216`, `3224`, `3231`, `3970`, `3977`), `re-pair` (`server.js:4026`),
  `client` (`server.js:4073`, `4081`, `4113`).
- **The owner token carries no control scope.** `server.js:122` — `['board', 'client', 're-pair']`. It
  cannot approve a gate (`agency.js:2415` requires `kind === 'agent'`), cannot drive autonomy or the
  model probes, and cannot re-pair the channel without a single-use code printed on the server console
  (`server.js:365-383`, `4036-4044`). A console session holds `['board', 'client']` (`server.js:123`).
- **The request body is capped.** `server.js:1787` (1 MB) and `server.js:1829-1878`: the cap counts
  bytes as they arrive, an oversize declaration is refused before a byte is read, the answer is 413 in
  the office's error shape, and the drain of a refused upload is itself bounded (`server.js:1797`).
- **The credential store keeps only digests; the CLI prints the plaintext once.**
  `credential-store.js:34-36` (sha256 hex), `credential-store.js:47-55` (constant-time comparison that
  never throws into the request path), `credential-store.js:90-135` (0600 in a 0700 directory, the mode
  applied rather than asked for, through a temporary file only the office can create).
  `tools/agency_credentials.js:114-127` prints the secret once and stores only the
  digest; `tools/agency_credentials.js:91-106` (`list`) prints no digest. The office refuses to start on
  a loose store (`credential-store.js:149-184`, `server.js:196-213`).
- **A deliverable ref cannot escape the office root.** `deliverable-ref.js:267-287` refuses absolute
  paths and unknown repositories; `deliverable-ref.js:175-193` resolves the real path of both root and
  target, so a symlink out of the tree is refused. The check runs on every close path
  (`agency.js:2076`, `2271`, `2953`).
- **A derived task id carries no secret and no privilege.** `task-id.js:38-49`: the identity (the
  project's name, the title, the phase and the role) is hashed with sha256 and reduced to six base-36
  characters, so the id is one-way — it does not carry the title, the project name, or anything else the
  office keeps to itself. The board publishes the title beside the id (`agency.js:2828-2849`), so no
  principal can learn a title from an id it may not already read; a reader holding only a published id
  can at most confirm a title it can already guess. No authorization decision rests on the id being
  unguessable: the evidence route is behind the credential guard and checks the task's own attachment
  claim (`server.js:3544-3574`), and a deliverable ref is checked as a path, never as an id
  (`deliverable-ref.js:267-287`). The determinism across boards is the module's stated purpose
  (`task-id.js:51-58`), and the taken-set rule keeps one board from handing the same id out twice
  (`agency.js:1889-1894`, `agency.js:727-753`). An id is frozen at mint time, so a renamed task keeps
  its handle: the citation goes stale rather than pointing at other work (which SEC-13 shows any
  principal can do).
- **Secrets are not written into the mutation trail, the board payload or an API response.** The
  mutation trail records method, path, principal and status only (`server.js:389-397`). The board
  payload carries no credential (`agency.js:2828-2849`). The Telegram bot token is exposed to callers
  only as a boolean (`client.js:406-412`) and is stored 0600 (`client.js:96-103`). The console page
  carries no secret — its only credential field is an empty prompt for the owner secret
  (`public/index.html:107-111`).
- **Telegram HTML injection is handled.** `client.js:202-209` sanitizes and clips the HTML body and
  leaves plain mode alone; `client.js:242-251` escapes every board value in the decision request.
- **Static file serving is contained.** `static-files.js:53-99`: relative containment (a sibling
  directory sharing the root's name prefix is refused), no dotfile components, an extension allow-list,
  and a final realpath check (`static-files.js:87-97`).
- **The console session cannot be minted anonymously.** `server.js:339-363`: a new session requires the
  owner credential, a non-loopback bind disables sessions outright, and the session id is 32 random
  bytes.
- **The stage machine enforces acceptance authority and the self-acceptance rule.**
  `project-pipeline.js:285-301`, `306-325`; `project-pipeline.js:165-173` deliberately ignores any
  caller-supplied verdict fields on a checklist.

# Limits

- Read-only. No source file was changed; the fixes are separate board tasks.
- No exploit was attempted and no request was made against a running office; the server was not disturbed.
- The console front end (`public/`, beyond the credential prompt in `public/index.html`), the tunnel and
  edge configuration, CI, dependency CVEs, the Foundry and Harbor MCP servers, and the office's other
  check harnesses were not reviewed.
- `client.js`, `static-files.js`, `deliverable-ref.js` and `project-pipeline.js` were read only to
  verify claims about the files in scope, not audited in their own right.
- This review judges the office's code against its own rules; it is not a certification.
