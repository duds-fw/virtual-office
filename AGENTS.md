# Virtual Office — working rules for agents


## Knowledge recall — graph first (first guardrail)

The project keeps a knowledge graph in `graphify-out/`. It is the first
guardrail on every task, before tools, reads or searches.

- Query first: before grepping, reading a file, or scanning session history,
  run `graphify query "<question>"` against `graphify-out/graph.json`. Read
  files only for what the query did not answer.
- Keep it current: if `graphify-out/graph.json` is missing or older than a
  day, refresh it incrementally with `graphify . --update` before relying on
  it. Never fall back to scanning because the graph is stale.
- Register what you learn: a new code path, a changed decision or a resolved
  defect goes back into the graph. A fact that lives only in a transcript is
  a fact the office pays for again.
- Session history is the last resort, never the first step.


These rules apply to any agent working in this directory. The global
`AGENTS.md` applies too; this file adds what is specific to the office.

## What this project is
The office is an agency simulator. It runs projects, sprints and tasks through
roles (see `agency.js` ROSTER). Work here changes the office's own behaviour,
so the rules below are about not wasting the office's token budget.

## Question vs Task (classify first)
- Question (asks/describes/wants to know): answer in text, no tools, no delegation, unless a fact is genuinely missing and truly needed.
- Task (asks to do/change/create/run/dispatch): classify intent, then route/execute.
- Never turn a pure question into a tool round-trip or subagent fan-out. A question costs an answer, not a tick. When unsure, ask one clarifying question.

## Who does what (owner decision D10, 2026-10-26)
- The **owner** talks to the **Orchestrator** in the chat session. Work the
  owner asks for in that conversation is done in the session, directly, by the
  Orchestrator.
- Work that is *the office's* — its board, pipeline, roles, budget, delivery,
  and its own running service — is **dispatched to the office**: it runs under
  the roles, gates and invariants in this file, and the result is reported back
  to the owner. The Orchestrator is the office's lead agent, so dispatching
  means picking the owning role, not escalating to a third party.
- A defect in the office's own service is the office's work: route it to the
  role that owns the service, drive it to a **verified** fix, commit it, and
  report the result. A filed task is not a fix.
- The authority for this split is `docs/agency-decisions.md` §D10.

## Token discipline (strict)
The office is billed per token and tracks spend per role against a
4,000,000 token/day budget, except the orchestrator lead, which is uncapped.
Every role that exceeds its budget is refused further work until the next local day.

- **Read only what you need.** Use `rtk read`, `rtk grep`, `rtk ls`, `rtk find`,
  `rtk git`, `rtk diff`, `rtk json`, `rtk tree`, `rtk wc` instead of raw
  `cat`/`ls`/`grep`/`find`. They strip noise and summarise.
- **Filter at the source.** `jq`, `python3 -c`, `grep -m`, `head` — never
  download a whole document to read one field.
- **Anything bulky goes through caveman.** `caveman_compress` for text,
  `caveman_toon_encode` for tabular JSON. Recover with `caveman_retrieve`.
- **Never cat a large file into context.** Check size first
  (`rtk wc <file>`), then read the slice you need.
- **Bound your output.** Report findings, paths and verdicts — never paste file
  contents back.
- **Do not re-read what you already read.** Cache the conclusion.

## No overthinking. No overlooping. (binding on every role and subagent)

The office is billed per token. Two rules bind every task:

- **No overthinking.** Do the smallest thing that fully answers the request.
  Reason before acting, once, and write the reasoning into the artefact
  (record, report, task comment) rather than into the deliberation. Analysis
  past the point where the evidence settles the question is cost, not
  rigour. If the answer is already in a file, a record or the last message,
  use it — do not re-derive it.
- **No overlooping.** Do not re-read a file you have already read; do not
  re-run an unchanged measurement, test or command; do not re-open a
  validated decision without new evidence; do not enter a self-review or
  re-planning cycle that produces no new evidence; do not repeat an
  identical tool call. A failing step gets **two** attempts — a different
  hypothesis counts as a different attempt — and the third is a blocker to
  report, not a retry. Stop when the acceptance criteria are met and report.

The deliverable is a correct, committed, reported result. Deep work belongs
in the artefact, not in the agent's private reasoning.

## API contract
The office API is the source of truth; do not read the JSON state files
directly while the server is running — the server holds that state in memory
and will overwrite your edit.

- `GET /api/agency/state` — board, tasks, roster, metrics, standup
- `GET /api/agency/checks` — the office's own check inventory: the last sweep's verdict and the red rows
- `GET /api/agency/workload` — capacity and utilisation per role
- `GET /api/agency/metrics` — velocity, SLA, lead time, utilisation
- `GET /api/agency/savings` — what rtk + caveman have saved
- `GET /api/agency/lessons` — what the last retrospective changed
- `GET /api/agency/models` — model routing state and queued work
- `GET /api/agency/health` — provider health, stuck subagents
- `POST /api/agency/task/:id/status` — transition a task
- `POST /api/agency/task/:id` — `PATCH` edit, `DELETE` cancel
- `POST /api/client/decision` — raise a strategic decision for the owner
- `POST /api/client/notify` — send a plain-text message to the owner channel (Telegram); body `{ "text": "..." }` (max 4000 chars). Used to report completed work or status to the owner.

Autonomy — the office's own throttle, its usage and its kill switch. Every
`POST` here needs the `control` scope, which only the roster roles
`devops_sre` and `orchestrator_lead` carry; the reads are open to every
authenticated caller.
- `GET /api/autonomy/budget` — the autonomy limits: the daily step cap, the
  hourly tick cap, the concurrency cap, the stale-session age, the per-role
  token budget
- `POST /api/autonomy/budget` — scope `control`; apply new autonomy limits.
  Body keys `dailyTokenBudget`, `maxStepsPerDay`, `maxTicksPerHour`,
  `maxConcurrentRuns`, `staleSessionMinutes`, `roleTokenBudget`, `intervalMs`
  — each a positive number, `intervalMs` at least 60000; answers the limits
  it applied and the whole budget
- `GET /api/autonomy/status` — the kill switch, the day's usage and the live runs
- `POST /api/autonomy/reap` — scope `control`; reap the goal runs whose
  session is stale or finished; answers how many were reaped
- `POST /api/autonomy/tick` — scope `control`; run one tick; answers `423`
  with `{ "reason": "stopped" }` while the kill switch is armed
- `POST /api/autonomy/stop` — scope `control`; arm the kill switch so every
  tick is refused; answers `{ "stopped": true }`
- `POST /api/autonomy/start` — scope `control`; clear the kill switch so ticks
  run again; answers `{ "stopped": false }`

Employee ecosystem (reference: `docs/unified-office-ecosystem.md`):
- `GET /api/comm/employees`, `GET /api/comm/employees/:id` — the unified
  employee record and its OpenCode session binding
- `GET /api/comm/permissions`, `POST /api/comm/permission/reply` — surface and
  resolve a pending approval; a pending request is never auto-approved
- `POST /api/comm/discussion`, `GET /api/comm/discussion/:id` — a
  multi-employee discussion; the POST answers 202 with its id
- `POST /api/comm/message` — one synchronous employee turn
  `{ "employeeId": "...", "text": "...", "conversationId": "..." }`
- `GET/POST /api/meetings`, `GET /api/meetings/:id`,
  `POST /api/meetings/:id/<agenda|participant|decision|action-item|follow-up|summary|close|session>`
- `GET /api/ecosystem/status`,
  `POST /api/ecosystem/<slack/poll|proactive|interoffice/tick>`
- `GET/POST /api/memory/<employee|office|cross>` — scoped memory; cross-office
  memory exists only for linked projects and is readable only by listed
  participant offices

## Rules for the work itself
- **Do not restart OpenCode.** A restart aborts every running subagent and
  drops the caller's in-flight command. If a service must be restarted, say so
  first.
- **Do not route a provider through the caveman proxy unless caveman owns that
  route.** Check `caveman doctor opencode` for owned routes first. The proxy
  forwards `openai`/`anthropic`/`opencode-go` to their canonical upstreams;
  `minimax-coding-plan` must stay direct.
- **The provider may be quota-limited.** That is not a failure to retry — the
  work queues and resumes automatically. Do not spin.
- **When a task is blocked by a gate, request the correct approver.** Do not
  bypass a gate.
- **Own decisions are execution-level; the owner's are strategic.** Escalate
  scope, budget, risk and prioritisation to the owner. Implementation choices
  are yours.

- **Browser verification for client-visible changes.** A task that changes
  what a client sees (console pages, panels, anything a browser renders) is
  not accepted until it has been verified in a **real browser**. The acceptance
  evidence must be a browser check through the **playwright** MCP server; do not
  hand-roll HTTP assertions for UI behaviour. This host has no desktop, no X11
  and no virtual display: the browser is headless Chromium, and the repeatable
  sweep is `node tools/ui_verify.js`. Both paths read the same screen
  definitions; the setup and the acceptance path are in
  `docs/ui-verification.md`.

- **A harness reports a check it did not run as a failed check.** A missing
  prerequisite — an office that cannot be reached, a credential that cannot be
  read, no chromium — is a FAIL, never a SKIP, so a green run always means the
  property was proved.
- **A check that cannot fail is not a check.** A green run over a corpus that
  happens to hold no violation proves only that the rule does not fire on a
  clean corpus, and a rule that never fires is indistinguishable from a rule
  that works. So a harness that decides something exercises that decision
  against a corpus it controls before it reads the real one:
  `tools/task_citation_check.js` asks its own rule whether a document citing an
  id the board cannot resolve is caught, and reads the answer as proof that a
  green run over the corpus means something.
- **The office sweeps its own check inventory, and the inventory is the
  guardrail** (added 2026-12-03). The office ran exactly one check of itself
  per tick — the one that asks whether the documents still match the code —
  and the other forty-six harnesses under `tools/` were run only when a human
  remembered to run them. Two of them sat red for a day while the office
  reported itself healthy, and both were real defects in `server.js`: the
  office's health was one check, and it was green. `office-checks.js` owns two
  things now. The **inventory**: every file under `tools/` is either swept by
  the office or excluded with a reason, and there is no third state, so a
  harness that is added and not declared is a defect the inventory check finds.
  The **sweep**: the inventory runs on the office's own cadence, because a
  sweep costs a subprocess per harness and belongs to the office's clock rather
  than to a reader's; the state block carries the last sweep's verdict and
  never waits for one, so a reader never waits for the office to check itself.
  Two rules follow. A harness the office does not sweep is **excluded with a
  reason**, never quietly dropped — an exclusion with no reason is a gap with
  no name, and `tools/office_checks_test.js` reports one. And a check that did
  not run is a red check: a harness that times out, crashes or prints nothing
  is failed, because a green sweep that did not happen proves nothing.
  A third rule is about who may sweep. **Only the office sweeps its own
  checks**, and the answer has two parts: a copy of the office that keeps its
  book somewhere else is not the office (`office-paths.js` answers that), and a
  process that was started *under* a sweep is that sweep's own work — the
  sweep marks everything it runs, and an office that carries the mark never
  starts a sweep. A harness starts an office of its own, so without the mark
  a sweep starts a harness that starts an office that sweeps: on 2026-12-03
  that ran nine harnesses at once until the unit's own timeout killed it. The
  mark makes the recursion impossible rather than merely unlikely, and a
  harness that times out is taken down with its whole process group, so a
  timed-out check leaves no office of its own running.

- **The owner's briefing carries the office's own checks.** The owner reads the
  daily briefing, not the tick's state block, so the briefing is how a red
  check reaches them: the office says so itself, and does not wait for a lead
  to notice. It carries the sweep's verdict on one line, directly under the
  sprint line so it cannot hide behind a green marker: **green as evidence**
  (`✓ The office's own checks: 46 checks, 1448 passed, 0 failed`), **red as a
  ⛔ that names the failing check**, and **⚠️ when the sweep has not run or is
  in flight**. A sweep that has not run is never reported as green — the same
  rule the harnesses follow: a check that did not run is a failed check, never
  a silent one. `office-checks.js` owns the sentence (`healthLine()`), because
  the module that owns the checks owns the words that describe them;
  `briefing.js` only prints the line it is given.

- **The office's paths come from one owner.** `office-paths.js` is the only
  module allowed to turn the office's environment into a path
  (`AGENCY_ROOT`, `AGENCY_STATE_DIR`, `AGENCY_CREDENTIALS_FILE`,
  `AGENCY_OWNER_SECRET_FILE`, `AGENCY_REPOSITORIES_FILE`). Ask it for
  `OFFICE_ROOT`, `STATE_DIR` and the rest instead of reading those variables
  yourself: two owners of one rule is how the credential store came to be
  written in one place and read from another. `tools/office_paths_test.js`
  enforces it.
- **The guard's exemption is per variable, not per file.** A module that is
  entitled to one of the office's path variables is not thereby entitled to
  the rest. The two interoffice bridge scripts (`foundry-inbox.js`,
  `foundry-outbox.js`) keep their own `AGENCY_STATE_DIR` default — they
  bridge to another office, not this one — but this office's own owner
  credential is not theirs to resolve: they take it from `office-paths.js`
  like every other module. The inbox calls this office's board API as the
  owner, so a secret it cannot read is an inbound message it drops.
- **The credential rule has one owner too.** `credential-store.js` owns the
  digest, the shape of a stored digest, the constant-time comparison, the
  store reader and writer, the permission rule (0700 directory, 0600 file)
  and the owner's local plaintext copy. `tools/agency_credentials.js` and
  `server.js` both ask it; neither spells it for itself. A credential the
  CLI writes is the credential the office accepts — `tools/office_paths_test.js`
  proves that end to end, and its ownership cases fail if either surface
  grows a copy of the rule again.
- **The rule is applied, not asked for.** A mode that is requested is not a
  mode that is held: `mkdirSync` with a mode leaves an existing directory's
  own mode alone, and `writeFileSync` with a mode leaves an existing file's
  own mode alone. So the writer tightens the directory to 0700, writes
  through a temporary name only it can create (`openSync(tmp, 'wx', 0o600)`),
  sets the mode on the descriptor, and removes the temporary file when the
  write fails — a failed write leaves no copy of the plaintext behind. And a
  read enforces the rule too: the provisioning CLI checks the permissions
  before every command, `list` included, so it cannot read a store the
  office would refuse. The record is
  `docs/credential-write-path-2026-12-06.md`.
- **A measurement names its period.** The savings report added RTK's global,
  all-time counter — every project on the host, forever — to the office's
  spend for the day and reported the ratio to the owner as "73% of spend".
  Count one period, name it in the payload (`scope`) and in the owner's
  digest, and keep the all-time view beside it as labelled context. Never
  divide an all-time counter by a day's spend, and never let a context figure
  into a percentage without saying which period it belongs to. The payload's
  *shape* carries the period too: a figure sits with the other figures of the
  period it belongs to, and the block it sits in names that period. In
  `GET /api/agency/savings` the per-command rows are the all-time,
  project-scoped breakdown (`rtk gain -p` has no per-day breakdown at all),
  so they travel as `rtk.allTime.byCommand` beside the all-time totals; the
  day block (`rtk.commands`, `rtk.tokensSaved`, `rtk.percent`) carries day
  figures only. The owner's digest line reads the rows from
  `rtk.allTime.byCommand` and prints their period beside them.
- **A read that fails says so.** The caveman read needed `node:sqlite`, a
  builtin only from Node 22, and the office runs Node 20: the read failed and
  the report answered "0 tokens saved, no error" while the database held
  fifteen recoveries. A zero means zero was measured; a read that cannot
  happen reports an error. Where a runtime builtin is not available, the
  fallback has to exist — a comment naming it is not a fallback.
- **The state directory has one owner too.** `office-paths.js` owns `STATE_DIR`.
  `client.js`, `work-queue.js` and `token-savings.js` used to compose
  `<module dir>/state` for themselves, so an instance given its own
  `AGENCY_STATE_DIR` read the live office's channel credential, its parked
  work and its session file — silently, because the reads succeeded. Ask the
  owner for `STATE_DIR`. `tools/office_paths_test.js` guards both halves: no
  module composes a state path by hand, and an instance with a state
  directory of its own reads its own credential, queue and session file and
  touches no file of the live office's. The state directory holds credential
  material; a second instance reaching it is not a small thing.
- **A growing record is not served on a fixed timer.** The activity feed was
  polled every seven seconds and answered with the whole permanent journal —
  2.34 MB and 10,277 entries at the 2026-11-27 measurement — with the server
  re-reading and re-parsing the file for every request, so the cost of a poll
  was a function of the office's total history rather than of what had
  changed. A reader that polls gets a cursor: `?since=<count>`, the answer
  carries only what the reader has not seen, and a reader that has fallen
  behind is told to reset. `activity-journal.js` owns the read (the file stays
  the record; a parsed tail is kept in memory and re-read when another writer
  grows it); the console owns its cursor and appends the delta to the array
  it already holds. Never re-send a record to a reader that already has it.
- **A poll's cost is what changed, not what the office is.** The console's
  live poll asked for the whole office every seven seconds: 900 KB — 98.9% of
  it the board, which changes a few times a day — and a server-side rebuild
  that spawned three OpenCode calls and an RTK call, because the session list
  and the day's optimisation figures were collected afresh on every poll.
  Two rules follow. A reader names what it already holds: the board is served
  by revision, and `agency.revision()` owns that revision — the fingerprint
  of the file the board lives in, the per-role token accounting and the hour,
  which is everything the board payload is derived from. A part that costs a
  subprocess is collected on its own cadence, not the reader's: the session
  list and the day's figures are collected once a minute, and the budget
  check, which decides whether the office may spend another token, asks for
  fresh sessions when it decides.
- **The office observes its own sessions, and a read does not write.** The
  OpenCode server on this host is shared with another office, so the session
  list answers for both. The engine journalled the other office's delegations
  as its own spawns, reported the other office's orphans as its own stuck
  subagents, and — on a *read* of `GET /api/agency/health` — appended a
  `subagent.reaped` entry to the permanent journal every time, claiming an
  interruption it never performed. Two rules follow. A session is this
  office's when it descends from this office's own autopilot session
  (`state/autopilot_session.json`): a session outside that tree is another
  office's work — do not journal it, do not report it, do not count it. And a
  read path computes and returns: if the engine did not act, the journal must
  not say it did. A journal entry is a claim about what the engine did, and a
  read that interrupted nothing claims nothing. The console's live list is
  covered by the same rule since 2026-12-02 (`docs/console-live-scope-2026-12-02.md`):
  the live list is filtered to this office's own tree *before* it is sliced to
  30, and the bill and the console are grown from the **same** closure
  (`officeSessionIds()` with `accountingRoots()`), so the owner can never see a
  list that does not add up to the bill. One rule, one closure, one answer — a
  second closure of the same tree is a second answer, and one of them will be
  wrong.
- **The office asks the host for its own tree; it does not filter the host's
  window** (added 2026-12-02). The host's session list is shared with another
  office and flooded by the office's own model-router probes — one host
  session per probe — so the newest 60 sessions hold only the newest of the
  office's own work. Those sessions then fall out of that window within
  minutes: on 2026-12-02, 3 of the office's 5 sessions touched that day were
  outside it, 465,582 tokens of the office's own spend were never billed, and
  the console published 2 of the 5. The host can be asked for the office's own
  tree directly — `session.list` with `parentID` names the children of one
  session, `session.get` names one session — so the office collects its own
  tree instead of filtering a window that empties itself. Two consequences to
  keep: the bill *rises*, because spend that was already paid for starts
  being counted (that is the honest number, not new spending); and a reader
  that trusted the query without checking the parent link would count the
  other office's sessions, so the collected rows are filtered by the same
  closure before anything is billed or published.
- **A liveness check measures silence, not age; and it acts once** (added
  2026-12-02). The stalled-delegation recovery used to measure its five-minute
  deadline from a delegation's *creation* time, so a delegate that was still
  working when the deadline passed was interrupted mid-flight — on 2026-12-02
  that cost the office a delegate's board writes, in the tick before the fix.
  The deadline is measured from the delegation's last activity (`time.updated`,
  falling back to `time.created`), the same signal the run reaper reads, so
  the two no longer disagree about what a dead run looks like. Two rules
  follow. Ask "has this stopped moving?", never "is this old?": an age
  threshold interrupts work that is still in flight, and the price of that
  mistake is a lost delivery, not a saved minute. And a check that interrupts
  something interrupts it **once** — a delegation already released is not
  released again, however often the check runs.
- **A delegate runs only the commands its own bash permission allows** (added
  2026-12-02). A command runs only if it matches *that* agent's own bash
  permission set, so the question before dispatching is not "which agent" but
  "does this command match that agent's permission set". The DevOps/SRE
  delegate's bash is pattern-restricted: `node tools/*`, `git*`,
  `systemctl is-active*` and `systemctl status*`; everything else asks for
  approval. In an unattended tick nobody answers an approval request, so a
  command that asks never runs — the office's five-minute stall rule
  (`stalledDelegateMinutes: 5`) then interrupts the delegation, and the work
  is lost. So an arbitrary command needs a delegate whose bash permission is
  `allow`: the implementation, debugging, research and backend delegates have
  it. A chain that must survive a cancelled delegation belongs in one script
  on disk, launched detached and flock-guarded so it cannot run twice.
  Why it matters: on 2026-12-02 three delegates of one tick produced nothing
  for this reason, and the rule exists so the next tick does not pay for it
  again.
- **A delegate's own command must be short** (added 2026-12-05). The stall
  rule above measures silence, and a delegate that sits inside one long bash
  chain is silent for the length of that chain: on 2026-12-05 three
  consecutive delegations were lost this way — one stopped after its commit,
  two were cancelled during the restart — and the office served code its tree
  no longer held for three ticks. So a delegate runs ONE short command, the
  long chain belongs in one script on disk launched detached and flock-guarded,
  and the proof is read from that script's log afterwards with file tools,
  never from a delegate's polling loop: a delegate that has to poll is a
  delegate that will be interrupted.
- **A drift verdict of `STALE` is an instruction, not a note** (added
  2026-12-02). Every tick's state block carries `service_drift`. A verdict of
  `clean` means no action, and `moved, serving code unchanged` means the tree
  moved only in files the office does not load — a document, a tool, a test —
  so it means no action too: never restart for a commit that changed no serving
  code. A verdict of `STALE` means the serving process runs code the tree no
  longer holds — the tick that reads it restarts the office (kill switch
  armed, between ticks, so no second tick starts) and reads the verdict again
  before it closes. Do not treat it as a note for a later tick: on 2026-12-02
  the office served its pre-fix liveness code for 1 h 42 min, and that stale
  code is what kills live delegates. A restart must not ride on a tick's close.
  The office owns that restart, and it is a tool: `tools/restart_service.js`,
  run between ticks. It restarts for one reason only — the serving code
  moved — and it refuses a `clean` verdict, a `moved` verdict (a commit that
  changed no serving code is not staleness), a tree with uncommitted serving
  code — a file the office has written and never added counts as uncommitted
  too — and an `unknown` verdict (there is no boot record: read
  `state/service.json` before deciding anything). It arms the kill switch
  through the office's own API (`POST /api/autonomy/stop`) and removes it
  (`POST /api/autonomy/start`) only after the boot record
  (`state/service.json`) names the tree's commit — so never compose the
  switch's path yourself, and never remove the switch before the new process
  is proven.

- **A tick that reads `STALE` may restart the office itself.** The restart
  stops `virtual-office.service`, and the office's own tick does not run inside
  that service: the autopilot session runs in the shared OpenCode daemon, so
  the process the restart stops is not the process the tick runs in. On
  2026-12-05 the tick that read `STALE` fired the restart, waited for the boot
  record to name the tree's commit, read the verdict again (`clean`) and closed
  with the office's own sweep green under the new code. So the tick that reads
  the verdict restarts the office there and then, rather than leaving the
  tree's code unserved for another tick. The switch is removed only after the
  new process is proven, so a cancelled delegation leaves it armed and the
  office refusing new ticks until it is removed (`POST /api/autonomy/start`).

- **A task id is derived from the work it names — and it is still not a citation.**
  Since 2026-12-05 an id is minted deterministically: `task-id.js` owns the
  shape of an id and the derivation, and it derives the id from the project's
  name, the task's title, its phase and its role — the four things a document
  may cite a task by. So the same work mints the same id on any board, an id
  already on the board is never handed out twice (the next deterministic
  variant of the identity is used instead), and the id is frozen at mint
  time: renaming a task never re-derives its id. The tasks already on the
  board keep the random ids they were minted with, so their ids still do not
  survive a re-seed — and the rule for a document is unchanged: cite a task
  by its title, its role and its phase, never by an id, and check an id
  against the live board before it is written down. A citation the board
  cannot resolve is false provenance, and it is worse than no citation: a
  reader follows it and finds nothing.
- **The task id's shape and derivation have one owner too.** `task-id.js`
  owns both: the shape of an id and the derivation from the project's name,
  the task's title, its phase and its role. `agency.js` asks it for an id;
  `tools/task_citation_check.js` asks it for the shape an id has when it
  appears in prose. Two owners of one rule is how an id ends up quoted as one
  thing and minted as another.
- **The office checks its own citations.** `tools/task_citation_check.js` asks
  the live board which ids it holds and compares them with every id the
  office's documents cite, and it runs in the office's own sweep: a document
  that cites an id the board cannot resolve is a red row that names the
  document. A document that keeps its ids for the record carries the marker
  `office:board-history-record` on one line after its first heading, and three
  owner-authority documents are exempt — with their reasons printed by the
  check, so an exemption nobody can see is an exemption nobody can challenge.
  The record is `docs/task-citation-check-2026-12-05.md`.
- **The task write path consults its caller.** `agency.js` owns the rule: a
  write to a task is allowed only by the principal responsible for that work —
  the office's own principals (the client, the roles that hold `control`, the
  Product Owner), the task's executor, the role that carries it, or the role
  it moves into. The status lanes follow one table: `ready` and `in_progress`
  are the work's own, `backlog`, `blocked` and `cancelled` are the office's. A
  refusal carries its reason (`not_the_executor`, `not_authorised`,
  `caller_required`), and a refusal changes nothing. A bare string is a
  principal only if the roster holds it: an unknown name resolves to a caller
  with no scopes at all, never to a fabricated approver. The scope table lives
  in the engine and `server.js` reads it from there — two copies of one
  vocabulary is how an office refuses a write it allows. The record is
  `docs/task-write-authority-2026-12-05.md` and the harness is
  `tools/task_authority_test.js`.
- **The acceptance path names its own verifier.** `agency.js` owns the record
  and `project-pipeline.js` owns the guard. A criterion is verified by the
  caller the office authenticated — never by a name in the request body — and
  the criterion records that caller's id and role. The acceptor must differ
  from every role that delivered the project and from the role that verified
  its criteria; the guard reads the deliveries from the board, so pointing a
  criterion at somebody else's task cannot buy an acceptance it has no right
  to. All three refusals carry one reason code (`self_acceptance`), and P8 is
  checked first, so a role outside the acceptor list is told
  `acceptor_not_authorised`. The record is
  `docs/acceptance-authority-2026-12-05.md` and the harness is
  `tools/acceptance_authority_test.js`.
- **The acceptance checklist is written by the roles that may accept.**
  `agency.js` owns the write path (`writeAcceptanceCriteria`) and
  `project-pipeline.js` owns the authority it asks (`isAcceptorAuthorised`) —
  one acceptor list, not two. The checklist is the contract the acceptance is
  judged against (P2), so the caller the office authenticated must be a role
  that may accept: any other caller is refused `acceptor_not_authorised`, a
  write with no caller is refused `caller_required`, and a refusal changes
  nothing. When the caller says nothing about merging, the write merges if
  the project already carries a criterion the office has verified — a
  replacement drops the verdicts with the criteria — and replaces otherwise.
  A `merge` that is neither absent nor a boolean is refused
  (`invalid_request`): the office answers what it understands, and refuses
  what it does not. One code means one status: `acceptor_not_authorised` is
  answered with 403 on every route, because that is what the code means.
  The record is `docs/criteria-authority-2026-12-05.md` and the harness is
  `tools/criteria_authority_test.js`.

## Project pipeline (standing rule)
The office runs projects through six stages: **Registration → Triage → Planning →
Delivery → Acceptance → Done**. The full design is `docs/design-project-pipeline.md`
and the owner's decisions on it are `docs/agency-decisions.md` §D7. Follow those
without asking whether they were the intended answers — they were.

- **Responsibility is assigned by RACI** (design doc §2). Exactly one accountable
  role per stage. The stage owners are: Registration — owner; Triage — Product
  Owner; Planning — PO + Orchestrator; Delivery — phase-matched roles;
  Acceptance — QA verifies, Product Owner accepts; Done — Orchestrator.
- **Acceptance is two acts.** QA marks each criterion `met`/`unmet` against
  evidence. The Product Owner accepts or requests changes. The owner ratifies
  only when acceptance would change scope, budget, or accepted risk. **You may
  not accept your own delivery** — the accepting role must differ from every
  role that produced the evidence (P7, P8).
- **Acceptance criteria are a typed binary checklist**, never free text. Each
  criterion is one falsifiable claim with `met: boolean` and `metBy[]`. If a
  claim cannot be written as a single sentence that is true or false, it is a
  goal, not an acceptance criterion — put it in `project.goal` (P2).
- **A task reaches `done` only with a `deliverable`** naming what it produced
  (P3). A project reaches `done` only when every criterion is met and every
  referenced task is done (P4).
- **The Orchestrator owns the cross-project delivery timeline.** Multiple
  projects run concurrently and role capacity is shared across them. Sequencing
  contending work is the Orchestrator's call (P9), not the owner's, unless the
  contention changes scope, budget, or a committed date.
- **Do not exceed the project budget.** If the work genuinely needs more hours,
  raise a report item in the owner's digest with the overrun, the reason and the
  options. Do not spend the hours.
- **A missing engineering judgment is yours to make.** The escape hatch is for
  genuine strategic forks — different business outcomes — not for a decision
  with a defensible answer. Decide, record the reasoning, and carry it.

## Procedure (in force)
The office's Standard Operating Procedure is at `docs/sop-virtual-office.md` and
the per-role guidelines at `docs/role-guidelines.md`. **Both are ratified and in
force** (owner ratification D8, recorded 2026-10-26; re-affirmed by the owner
on 2026-10-30). They do not override this file, `docs/agency-decisions.md`, or
the code — precedence is unchanged. The owner updates and evaluates them
periodically, so read the current version rather than a memory of it.

- **The code wins.** `agency.js` is the mechanism; `docs/agency-decisions.md` is
  the authority; the SOP is the procedure; the role guidelines are role detail.
  A conflict escalates at L2 (Orchestrator); a conflict that would change an
  owner decision escalates to the owner.
- **Read the clause for your role.** Your role's section names the SOP clauses
  that bind you. When a task touches one of those areas, the clause is the
  procedure you follow.
- **If a clause looks wrong, say so and keep working.** The owner updates and
  evaluates these documents periodically. A role that finds an unworkable clause
  records the objection in the task and raises it — it does not silently ignore
  the clause, and it does not stop the work waiting for the answer.
- **Standards are references, not claims.** The office is not certified to any
  standard. Never describe the office, its work, or a role's output as
  "ISO compliant", "certified", or "audit-ready".

## Version control (standing rule)This project is under git. It was not, and that was a defect in the office's
own operating standard, not in anyone's judgement.

- **Every code change is committed locally before the task leaves
  `in_progress`.** Committing is inside your authority — do it without asking.
  A task whose deliverable is code but which has no commit is not finished.
- **A deliverable of kind `code` must carry the commit it was made in.** The
  office's own standard refuses to close a code task without a ref: the commit
  SHA when the work was committed in the office's own repository, or
  `<repository>:<sha>` — for example `lims:e6d30ba` — when the task's brief
  names another repository of `config/repositories.json`. A path is not a
  commit: the office accepts one, but the board then names a file instead of
  the code that produced it, and the commit is lost to the record.
- **A qualified commit is checked, not trusted.** The office verifies that the
  named repository is a git repository and that it holds that commit, and
  refuses the ref with `unresolved_deliverable_ref` when it does not. A
  qualified ref is therefore a claim somebody can open; a bare SHA of the
  office's own commits is recorded, not resolved, because the board's history
  carries work committed in the working repositories.
- **Every module runs git through `git-run.js`.** That module is the single
  owner of the rule that git reads the tree the call names: it drops every
  `GIT_` variable from the environment and runs git with `-C <root>`. Git
  takes the repository, the work tree and the objects from `GIT_DIR` and its
  siblings when the environment names them, so a direct
  `execFileSync('git', …)` may read a different tree than the one the caller
  asked about. Do not reintroduce one.
- **Never push, never open a pull request, never tag a release, and never
  write to a remote** without the owner's explicit go-ahead. Those are
  client-visible actions and belong to the owner.
- **Never commit `state/`.** The server owns it in memory and rewrites it on
  every tick. `state/client.json` holds the owner bot token — it is
  `.gitignore`d and must never enter history.
- **If you find yourself editing a file that is not under version control,
  that is the more urgent problem.** Fix the version control first, then do
  the feature work. Recoverability outranks features.
- **The DevOps/SRE role owns the Deployment gate's recoverability check.** A
  project that delivers code which cannot be restored does not pass
  `security_signoff`; it goes to DevOps/SRE, not to the owner.
