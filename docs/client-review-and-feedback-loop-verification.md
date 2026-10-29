# Verification: Client review and feedback loop

## Scope
Audited the review lane and client feedback surface across `agency.js`, the task-status and client API routes in `server.js`, and the owner-facing client feedback controls in `public/index.html`. Evidence is code-only; no runtime probes were run.

## Evidence

- `agency.js:304-325` — `review` is itself an open work status, so a lane is represented by ordinary task state rather than a separate queue. A task enters `review` only from `in_progress`.
- `agency.js:1305-1382` — `checkStatusTransition` gives the lane exactly two exits: `done` through a qualified acceptor, or `in_progress` through one requesting changes; any other status from `review` is rejected as `invalid_transition`.
- `agency.js:1287-1295` — `isAcceptor` allows the client, Orchestrator, or Product Owner, and excludes the executor; `isExecutor` matches `task.ownerId`, covering `self_acceptance_forbidden`.
- `agency.js:1347-1372` — the `done` path requires a review-lane task, acceptor authority, no self-acceptance, an approved next-phase gate when one exists, and a deliverable with nonempty summary.
- `server.js:2768-2775` — `POST /api/agency/task/:id/status` delegates to `agency.setTaskStatus(..., body.status, body.reason, req.agencyCaller)`, so status grammar is enforced in one place rather than duplicated at the HTTP boundary.
- `server.js:3209-3258` — client feedback has explicit routes: `/api/client/notify` (text <= 4000 chars), `/api/client/decision` (raise/notify), and `/api/client/decision/answer` (option selection). `decision/answer` uses the authenticated caller as owner and ignores a claimed `body.client`.
- `public/index.html:2160-2185` — the dashboard renders pending client decisions and submits an option, then refreshes; this closes the decision-feedback half of the loop in the same UI surface.
- `tools/agency_transition_test.js` coverage in the reviewed range establishes the lane's one-way entry and the only two exits, acceptor-only acceptance, executor exclusion, and lane loss of scope after request-for-changes.

## Verdict
PASS. The review lane behaves as a closed loop: work enters from `in_progress`, leaves only accepted or sent back for changes, is closed by the client/Orchestrator/Product Owner rather than the executor, and requires a deliverable before it can pass. Client notifications and strategic decisions are separately available through scoped HTTP endpoints with a caller-authenticated answer path.

## Residual risks
- There is no automated feedback timestamp or notification-history surface; feedback freshness depends on poll-driven dashboard refresh and saved decision records.
- A client-facing notification is only as good as the supplied body text (`text` or `message`), with no attachment or thread support.
- Re-opening a lane returns the task to `in_progress`; this preserves history, but it requires the original executor to re-submit before acceptance can recur.
- UI controls were code-inspected only; no browser run was executed under this task.
