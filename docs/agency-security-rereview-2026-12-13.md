# Agency API — security re-review (2026-12-13)

The `security_signoff` gate cannot be signed until the findings that gate rests on are closed. This
is the re-review that says which of them are closed in the tree as it stands, and which are not.

## Scope and method

- **Tree reviewed:** `/home/opencode/virtual-office` at `8ae15a9` (`feat/skill-integration`). The
  running office serves this tree — `node tools/service_drift_check.js` → **33 passed, 0 failed**,
  so the code read here is the code that is serving.
- **Files read:** `server.js` (HTTP layer: token authentication, CORS/bind, route guards, triage and
  decision routes, console cookie, console assets), `agency.js` (`approveGate`, `raiseDecision`,
  `_decisionAttribution`, `writeAcceptanceCriteria`, `triageProject`, `createProject`),
  `project-pipeline.js` (`canTransition`), `credential-store.js`.
- **Method:** static reading of the code, plus read-only live probes against the running office on
  `127.0.0.1:9012` (unauthenticated requests only, plus one probe per credential that named a task
  that does not exist, which changes nothing). No server code was modified by this review.
- **Blocking set:** the verdict in `docs/agency-api-security-review-2026-12-12.md` — *"SEC-06,
  SEC-07, SEC-08, F-19 (medium) and SEC-11, SEC-12, F-18 (low) must be closed before the boundary
  is signed off."* That is the set this re-review judges.

## The blocking set

| Id | Severity | Status | Where it stands now | Why |
|---|---|---|---|---|
| SEC-06 | medium | **CLOSED** | `server.js:4249-4272`, `agency.js:1917-1925` | The triage is one act, judged before it is written: the route calls `agency.writeAcceptanceCriteria` with the triage payload and writes nothing itself; the engine routes it to `triageProject`, which refuses the whole triage — checklist, metadata and stage — before anything is saved. A refused triage leaves the project exactly as it was. |
| SEC-07 | medium | **OPEN** | `agency.js:1562`, `server.js:4119`, `project-pipeline.js:344-404` | `createProject` still takes no caller and the project-creation route still passes none. `canTransition` still enforces `actingRole` only for `acceptance` and `done`; registered→triaged, triaged→planning and planning→delivering carry no stage-owner check. Nothing stops a principal from creating a project and walking it through the first three stages. |
| SEC-08 | medium | **CLOSED** | `server.js:4573-4600`, `agency.js:3633-3643` | The decision route refuses any caller whose matrix role is neither `client` nor `orchestrator_lead` (403 `role_denied`), derives the attribution from the authenticated caller, ignores a body field that names an asker, and honours the engine's refusal instead of reporting `ok: true` over it. `raiseDecision` records nobody without an attribution. |
| F-19 | medium | **OPEN** | `server.js:36`, `server.js:1649`, `server.js:1989` | `OPENCODE_BIN` is still read from the environment with a fallback, and the CLI is still spawned with `cwd: '/home/opencode'` as the server user. A caller who controls the environment of the service controls the binary it runs. |
| SEC-11 | low | **OPEN** | `server.js:412`, `server.js:4627-4632` | The console session cookie is still `HttpOnly; SameSite=Strict; Path=/; Max-Age=…` with no `Secure`, and the console asset response still sets only content type and cache headers — no `X-Frame-Options`, no `frame-ancestors`. (The console is served over plain HTTP on the loopback, so `Secure` has to follow the request's scheme.) |
| SEC-12 | low | **OPEN** | `server.js:283-314` | `authenticateToken` still hashes the presented secret and compares it in constant time, and still keeps no per-principal failure count, refusal threshold or lockout. A wrong secret is refused every time; nothing records how many wrong secrets were tried. |
| F-18 | low | **OPEN** | `server.js:439-446` | Mutations are logged by `logMutation`, but no per-IP or per-principal rate limiter guards any route — there is no limiter symbol in `server.js` at all. |

**Count: 2 closed (SEC-06, SEC-08), 5 open (SEC-07, F-19, SEC-11, SEC-12, F-18).**

## The earlier review's Criticals

`docs/agency-security-review.md` (the first pass) also named F-01 to F-16. Its four Criticals are
closed in the current tree, and the live probes agree — every mutating route refuses an
unauthenticated caller:

| Probe (no credential) | Result |
|---|---|
| `POST /api/agency/task` | 401 |
| `POST /api/client/setup` | 401 |
| `POST /api/agency/approve` | 401 |
| `POST /api/agency/task/task_1cwavu/status` | 401 |
| `POST /api/orchestrate/goal` | 401 |
| `POST /api/autonomy/budget` | 401 |
| `POST /api/client/decision` | 401 |

F-01 is closed by construction rather than by a header: the server binds `127.0.0.1` by default
(`server.js:10`) and refuses a non-loopback bind (`server.js:390`), and `server.js` sets no
`Access-Control-Allow-Origin` at all, so there is no wildcard for a page to ride on.

## Item 16 of the earlier review

The earlier review's closing item asks for a re-review against the patched build before the gate is
signed. This document is that re-review: seven findings judged one by one against the tree, each
with the line that closes it or the line that leaves it open.

## Sign-off recommendation

**The `security_signoff` gate must remain unsigned.** Five of the seven findings the
2026-12-12 verdict names as blocking are still open: SEC-07 (project stages carry no role
ownership), F-19 (the CLI binary is environment-controlled), SEC-11 (console cookie and frame
headers), SEC-12 (no credential lockout) and F-18 (no rate limiter). Two are closed — SEC-06 and
SEC-08 — and the boundary itself holds: every mutating route refuses an unauthenticated caller and
the gate-approval route binds the approver to the caller's own matrix role
(`server.js:4573-4600`, `agency.js:2884-2944`).

The three VentureOS tasks waiting on that gate — `task_1cwavu`, `task_o2m0er` and `task_4uqhrf` —
stay blocked. The gate is a verdict on a boundary, and five of the seven findings it names are open.

## What would close the rest

1. **SEC-07** — thread the authenticated caller into `createProject`, and refuse the first three
   project transitions unless the acting role is the RACI stage owner for that stage
   (`project-pipeline.js`).
2. **F-19** — pin `OPENCODE_BIN` to a non-writable path the service cannot be redirected from, and
   run the CLI as an unprivileged user with a working directory it does not own.
3. **SEC-11** — set `Secure` on the console cookie when the request's scheme is https, and send
   `X-Frame-Options: DENY` with a `frame-ancestors 'none'` policy on the console HTML.
4. **SEC-12** — count consecutive failures per principal, refuse after a threshold, and log the
   refusal without the presented value.
5. **F-18** — put a per-IP limit on the mutating routes.
