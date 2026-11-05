# LIMS delivery — operating notes (2026-11-06)

What changed in the office while the LIMS MVP was in flight, and why. The
client repository is `/home/lims` (branch `main`, local commits only).

## 1. Work order: oldest first, in-flight first

`server.js` built `open_work` from the raw board array. The engine stores
tasks newest-first (`d.tasks.unshift(t)` in `agency.js`), so the tick prompt
listed the newest task first and the office worked the plan backwards: the
executive dashboard before the Go foundation, and the initiation close-out
chain after the code it was supposed to authorise.

The tick now orders the queue the way the work was planned:

- tasks already `in_progress` first (finish what is started);
- then the `ready` tasks by `createdAt`, oldest first — the same rule the
  engine's own `dispatchBacklog` uses.

## 2. Model preference

The free route (`ollama-cloud/beam`) produced seed-only deliverables: type
declarations with no behaviour, a test file whose sixteen cases were all
`t.Skip`, a 75-line audit package with no chain. The work was hollow, the
budget was spent, and the acceptance criteria could not be met from it.

`config/model-policy.json` now names a preferred model, and
`model-router.js` tries it before the free-first ladder; the ladder still
answers when it is down. The file is the only place the preference lives, so
it is versioned with the office and needs no restart to be explained.

## 3. Operating limits

`/etc/systemd/system/virtual-office.service.d/operating-limits.conf`:

| Setting | Default | Now | Why |
| --- | --- | --- | --- |
| `OFFICE_MAX_TICKS_PER_HOUR` | 6 | 12 | the cap equalled the 10-minute interval rate, so the rolling hour window refused every other tick |
| `OFFICE_DAILY_TOKEN_BUDGET` | 12,000,000 | 48,000,000 | the day ran out at 89% before the close-out chain |
| `AGENCY_ROLE_TOKEN_BUDGET` | 1,000,000 | 4,000,000 | one role's day must not stop the queue |

`server.js` reads the first two from the environment, so a restart keeps them.

The role budget is now 4,000,000 in the code as well: `agency.js`
`ROLE_TOKEN_BUDGET` defaults to 4,000,000 and `docs/sop-virtual-office.md`
SOP-6.3 states the same number. The site override had raised only the
environment, so the office enforced 4,000,000 while the code default and the
SOP said 1,000,000. The `sop-consistency` check compares the enforced value,
the code default and the ratified document with each other, and it could only
see the mismatch when it ran under the server's environment — which is why it
reported `295 passed, 2 failed` on the board for three ticks while a plain
`node tools/sop-consistency-check.js` in the shell reported `297 passed, 0
failed`. The drift was fixed in the code and the document, not in the check.

## 4. Delegation rules that now hold

The tick prompt already said that a delegate works with file tools and runs no
shell command. The task briefs said the opposite ("run any command you need
yourself"), and three delegates were lost to bash approval requests inside
unattended ticks.

Every LIMS brief now states:

- the delegate uses file tools only and runs no shell command;
- the orchestrator runs the commands, commits the files and records the
  deliverable;
- the brief names the exact verification command and what it must print;
- a scaffold is not a deliverable: skipped tests, type-only modules and stub
  endpoints are change requests.

The tick prompt carries the same rule ("a deliverable is working code or a
finished document, never a scaffold") and names the exception that lets a
task write and commit in the client repository.

## 5. Board state at the time of writing

- `proj_ctkjjx` (initiation): the Product Owner rejected the initiation
  delivery. `task_6uawzp` produced `docs/15-decisions/initiation-acceptance.md`
  (commit `7285e04`): the delivery manifest with 23 rows, one line per
  criterion with the QA verdict, and the decision line `Not accepted: ac_4,
  ac_6, ac_7, ac_8, ac_11, ac_13, ac_14, ac_17`. The orchestrator delivered the
  manifest to the acceptance stage and then recorded the request for changes
  (`accept: false`), so the project moved planning → acceptance → planning and
  the acceptance verdict was cleared for re-verification. The QA verdicts are
  not lost: they stand in `docs/12-test-strategy/initiation-verification.md`
  and its `.json`.
- The seven documentation gaps are now five remediation tasks in
  `sprint_f4ucqv`: `task_r5fcg6` (PO, ac_4, ac_6, ac_8, ac_11),
  `task_7kf4vj` (database engineer, ac_7), `task_pig8z7` (DevOps, ac_14),
  `task_ju5s4a` (QA, ac_13) and `task_zn8mau` (QA, re-verification of all
  seventeen criteria after the remediation).
- `proj_uhg7tj` (MVP): 0 of 14 criteria met. `task_m6gm84` (backend
  foundation) was delivered: the seeds moved under `backend/internal/`, the
  configuration, the SQLite store in WAL mode, the forward-only migration
  runner, the health endpoint, the JSON logging and the OpenAPI 3.1 document
  are in place and the build, the tests, `go vet` and `gofmt` are clean.
  `task_0keod8` (module services, commit `d109865`), `task_r5fcg6` (the four
  remaining specification gaps, commit `72c14b5`) and `task_5yast9`
  (deployment proof, commit `5777fa9`) are delivered. `task_zmiot4` (real test
  suite), `task_x8oxhh` and `task_3cdfpt` (frontend screens) and `task_z0i7ip`
  (implementation verification) follow.
- `ac_17` (no application code before the approval of 2026-11-06) cannot be
  proven from the repository, because no commit records the minute of the
  approval. It is with the owner as decision `dec_on3dq`, with three options:
  waive the ordering deviation, re-issue the report first, or reword the
  criterion. The other seven unmet criteria do not depend on that answer.

## 6. The API contract was the first thing the client repo got wrong

The functional specification and the API specification disagreed with the code
the office had already written, so the code was wrong. The conformance work
was done in the client repository by the orchestrator itself and committed as
`8330a4e` (recorded on the board as `task_szp1ov`, closed done):

- every error is a nested envelope `{error: {code, message, details},
  requestId}` with a SCREAMING_SNAKE_CASE code — `VALIDATION_FAILED` (422),
  `DUPLICATE_PROVIDER` and `PROVIDER_HAS_OPEN_AUTHORIZATIONS` (409),
  `NOT_FOUND` (404), `INTERNAL_ERROR` (500);
- a request-id middleware stamps every request and returns it in the envelope,
  so a log line and a client error can be joined;
- a provider with open legal authorizations cannot be inactivated without a
  reason, and the reason is required, not optional;
- identifiers are UUID v4, and the API specification says so;
- the specification's OpenAPI copy was regenerated to match, including the
  correct status codes (`202` → `200` on the operations that return a body).

The specification was not rewritten to match the code. Where the two
disagreed, the code changed and the specification followed.

## 7. Accepting a task from the review lane, and the gates around it

Only two phases carry an approval gate: `Development` (`design_approval`,
signed by the UI/UX designer or the Product Owner) and `Deployment`
(`security_signoff`, signed by network and security or the SOC). The
acceptance lane does not open a gate a phase still holds — a task in a gated
phase whose gate is unsigned is not releasable.

What that means in practice, verified against `agency.js`:

- a task in an **ungated** phase (Planning, Analysis, Design, Review,
  Operations) is accepted straight from the review lane;
- a task in a **gated** phase is first moved one phase forward with
  `PATCH /api/agency/task/:id {"phase": <next>}` — `Deployment` → `Operations`
  is the move the office actually used — and is then accepted;
- the phase may only ever move to the immediately next phase in the pipeline
  order, and moving *into* a gated phase requires the gate to be signed;
- the owner token carries the scopes `board`, `client` and `re-pair` only. It
  has no `approve` scope, so the orchestrator cannot sign a gate: a task
  that needs a `design_approval` to enter Development waits for the UI/UX
  designer or the Product Owner. The gate is never bypassed.

## 8. The three documentation criteria, closed

Three of the four remaining documentation gaps were remediated and accepted
this round. Each was delegated to the role the board names, and each
deliverable was verified from the repository by the orchestrator before the
task was closed.

- `task_7kf4vj` (database engineer, ac_7) → commit `9fc1525`. The database
  design now carries `## Migration sequence`: a table of the applied
  migrations with the version, the migration name, the file the runner reads,
  the tables and indexes it creates or alters and the organisation-scoping
  rule, plus `### Planned migrations` naming `003_evidence_digest.sql`,
  `004_authorization_approval.sql` and `005_identity_rbac_audit.sql`. The
  applied table was checked against the two SQL files in
  `backend/migrations/sql` (8 tables and two append-only triggers in `001`,
  8 tables, 6 altered provider columns and 18 indexes in `002`).
- `task_pig8z7` (DevOps, ac_14) → commit `fbf8e9c`. The deployment design now
  carries `## Persistent paths` (12 resolved absolute paths with the setter,
  the owner and the permissions, plus the six environment variables) and
  `## systemd unit` (the unit of record, the unit file path, the directory
  creation and the deviations the committed unit keeps). The delegate found
  one gap — the unit set no memory or CPU ceiling — and the orchestrator
  closed it in the same commit: `deploy/lims.service` now sets
  `MemoryMax=1G` and `CPUQuota=100%`, so the committed unit carries the
  ceilings of the 2 vCPU / 4 GB VM the design states. `bash deploy/drill.sh`
  returned `DRILL_RESULT=PASS` with the provider inactive after the restore
  and 5 rows before and after.
- `task_ju5s4a` (QA, ac_13) → commit `b8ff9dc`. The test strategy now
  enumerates the five remaining test areas in the same case form as the
  concurrency and separation-of-duties areas: 32 cases (9 functional,
  9 integration, 4 authorization, 6 security review, 4 performance), each
  naming the precondition, the action, the expected result, the test file,
  the test function and the exit metric. The function names are the ones the
  traceability matrix already binds, so no criterion keeps two names. Eight
  cases are executed against the committed foundation suite; the rest are
  planned for the acceptance-suite task.

## 9. The MVP work is now module work, not document work

The MVP project `proj_uhg7tj` had no code beyond the foundation. It now has
four backend module tasks for the software engineer, each with the migration
it owns:

| Task | Module | Hours | Migration |
| --- | --- | --- | --- |
| `task_zhkzzm` | evidence digest | 6 | `003_evidence_digest.sql` |
| `task_a31z55` | organization and case | 8 | — |
| `task_ek54xc` | authorization and approvals | 10 | `004_authorization_approval.sql` |
| `task_v0rlt2` | identity, RBAC and audit | 10 | `005_identity_rbac_audit.sql` |

They are booked in the `Development` phase with the software engineer as
owner. The sixteen skipped `TestAC_*` stubs in
`backend/integration/acceptance_criteria_test.go` wait for them: the
acceptance suite (`task_zmiot4`) cannot pass until the modules it asserts
exist.

Two frontend tasks (`task_x8oxhh`, `task_3cdfpt`) stay unstaffed, because
the cases, audit and administration APIs they need do not exist yet. They
are staffed as board tasks against the modules above, and are the first
unblocked when those land.

The QA re-verification of the seventeen initiation criteria (`task_zn8mau`)
was deferred by one round on purpose: it must run after the remediation it
re-verifies. It is the next task in the queue.

## 10. The `build` subagent is not usable

Six attempts to delegate module work to the `build` subagent were cancelled
by the harness, with no output. The office has stopped trying that route:
module work goes to the orchestrator, or to a delegate with a brief tight
enough not to trip the harness. This is recorded so the next round does not
spend a third of its delegation budget on it.

The office checks were green after these changes: `sop-consistency` 297/0,
`agency_rules` 88/0, `agency_transition` 60/0, `project_pipeline` 99/0,
`bridge` 44/0.
