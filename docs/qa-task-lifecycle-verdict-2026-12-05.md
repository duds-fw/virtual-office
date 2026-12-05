# QA verdict — task lifecycle and resource rules

Role: QA (`qa`), Virtual Office. Date: 2026-12-05. Repo: `/home/opencode/virtual-office`.
Task: "Test task lifecycle & resource rules" (Review phase, owner `qa`, 8h).

**Who wrote what.** The QA delegate (the `tester` subagent) wrote the assertions in
`tools/agency_rules_test.js` and `tools/agency_transition_test.js`. The delegate stalled before
writing this document, so the Orchestrator wrote it from the delegate's landed assertions and ran
every command; the per-script output is `/tmp/opencode/checks3.txt`. No assertion here was written
by the Orchestrator, and no assertion was written from a guess: each one was read out of the code
first.

## What was under test

Two areas of `agency.js` that the board depends on and that the existing suites left partly
unpinned:

- the **status lanes** — how work enters the review lane, how it leaves it, when a task may be
  closed, and what a phase walk may and may not skip;
- the **resource rules** — estimate bounds, the capacity ceiling, who may hold a task, and what
  happens to an owner's committed hours when work starts, moves or ends.

Existing coverage that was read and deliberately not duplicated: the approval gates and the
deployment security sign-off (`tools/agency_rules_test.js:41-70`), the escalation ladder
(`:91-117`), the per-role token budget (`:134-165`), owner decisions (`:171-197`), retrospective
learning (`:200-230`), the escalation-resolve endpoint (`:242-325`), domain input validation
(F-03, F-12, F-13, F-14, F-20 — `:333-439`), the defect-at-review-rejection path (`:469-513`), the
estimate-change capacity guard added in `f5755f4` (`:525-562`); and in the transition suite the
project-stage rules P1-P9 (`tools/agency_transition_test.js:133-679`).

## Resource rules — **met**

*Every line citation in this section is in `tools/agency_rules_test.js`.*

**Estimate bounds.** `MIN_ESTIMATE_HOURS` (0.25) and `MAX_ESTIMATE_HOURS` (200) are enforced on
both routes, and the boundary itself is pinned, not only the outside of it:

- `'an estimate of exactly 0.25 hours is accepted'` (`tools/agency_rules_test.js:571`),
  `'an estimate of exactly 200 hours is accepted'` (`:574`),
  `'an estimate just below the floor is refused'` (`:577`),
  `'an estimate just above the ceiling is refused'` (`:580`);
- `'the floor is accepted on the patch route too'` (`:584`), `'the ceiling is accepted on the patch
  route too'` (`:588`), `'an estimate above the ceiling is refused on the patch route too'` (`:592`),
  `'the refused patch left the estimate alone'` (`:595`);
- `'the points follow the estimate'` (`:597`) — a refused or accepted estimate moves the points with
  it.

**Over-capacity assignment is refused, and the refusal says why.** `'an assignment past the ceiling
is refused'` (`:610`), `'the refusal names the owner it will not over-commit'` (`:612`), `'the
refusal reports the hours the owner has free'` (`:614`), `'the refused task is blocked with a reason
naming the owner and the hours'` (`:618`), `'a blocked task holds no committed hours'` (`:622`).

**The estimate-change guard (commit `f5755f4`) — the gaps the first pass left.** The first pass
pinned that a raise past the ceiling is refused. This pass pins the cases around it:

- `'a change that would over-commit another agent is allowed on a task whose owner has the room'`
  (`:643`) — the guard binds the owner of the task, not the agent the patch names;
- `'the task's own hours are replaced rather than counted twice'` (`:653`) and `'the owner is left
  at exactly the ceiling'` (`:656`) — the task's own hours are replaced, not added, so the owner is
  left at the ceiling and not over it;
- `'a lower estimate frees the hours it gave back'` (`:662`);
- `'the refused patch left the estimate, the points and the status alone'` (`:674`) — a refused
  patch changes nothing at all, including the status;
- `'the refusal names the owner of the task and the hours it has free'` (`:671`).

**An owner at exactly its ceiling is fully booked, not over capacity.** This is the rule the
office's dispatcher relies on, and it was unpinned:

- `'a task that fills its owner exactly is staffed'` (`:685`), `'the owner is at its ceiling, not
  over it'` (`:687`), `'the committed hours are the sum of the open tasks' estimates'` (`:692`);
- `'the next task is refused once the owner is fully booked'` (`:697`);
- `'the fully booked task reaches done through the acceptance lane'` (`:706`), `'a closed task's
  hours leave the committed sum'` (`:708`) — a closed task stops holding its owner's hours.

**Work that ends releases the owner.** `'the task is owned'` (`:719`), `'the assignment commits the
task's hours to the owner'` (`:720`), `'the phase advance releases the owner'` (`:725`), `'the
released task frees the hours it held'` (`:727`), `'the released task counts for nobody'` (`:730`).

**Role eligibility.** `'an agent that works the phase but does not hold the role is refused'`
(`:741`), `'the agent that holds the role is assigned'` (`:744`).

**The dispatcher.** `'the dispatcher staffs a task that fills its owner exactly'` (`:750`), `'the
owner is fully booked after the dispatch'` (`:754`), `'a task with no capacity left waits for
capacity'` (`:759`).

## Lifecycle lanes — **met**

*Every line citation in this section is in `tools/agency_transition_test.js`.*

**The lane has one way in.** `'an assigned task waits in ready'` (`:691`), `'a task in ready may not
enter the review lane'` (`:697`), `'the refused submission leaves the task in ready'` (`:699`),
`'the executor submits its own work for review'` (`:706`), `'the acceptance is where the missing
deliverable is refused'` (`:711`), `'the refused acceptance leaves the task in the lane'` (`:713`),
`'the acceptance records the moment the work was completed'` (`:719`).

**The working state may not close a task.** `'a task in progress may not be closed by a status
write'` (`:737`), `'the refused close leaves the task in progress'` (`:739`).

**The start of the work is stamped.** `'a task that has not been worked carries no start'` (`:753`),
`'entering the working state stamps the start'` (`:760`), `'the work keeps the start it was given'`
(`:766`).

**The phase walk advances one phase at a time.** `'a patch may not skip a phase'` (`:782`), `'the
refused phase change leaves the phase alone'` (`:784`), `'the walk stops at the design gate'`
(`:798`), `'the walk stops at the security sign-off'` (`:807`), `'the walk visits the phases in
order'` (`:814`), `'every step of the walk moved exactly one phase'` (`:817`), `'the last phase
refuses to close a task with no deliverable'` (`:822`), `'the last phase closes the task through the
walk'` (`:827`).

**Cancellation lands where the code puts it.** `'work that has not started is cancelled'` (`:843`),
`'a cancelled task leaves the board'` (`:844`), `'work in progress may not be cancelled'` (`:854`),
`'work in review may not be cancelled'` (`:862`), `'the blocked work carries an escalation'`
(`:870`), `'cancelling the blocked work takes its escalation with it'` (`:874`).

## Task identity

One board rule changed after this verdict was written, on 2026-12-05, and it concerns how a task
is named rather than how it moves: a task id is now minted deterministically from the work it
names. The identity of a piece of work is the project's name, the task's title, its phase and its
role — the four things a document may cite a task by — and the id is derived from that identity
(`task-id.js:38-49`). `task-id.js` owns the shape of an id (`task_` and exactly six lowercase
alphanumerics, `task-id.js:19`) together with the identity, the derivation and the collision rule,
and `agency.js` asks it for an id instead of deriving one itself: the module is required at
`agency.js:24-27` and consulted at the only two places an id is minted — the seeding of the first
sprint (`agency.js:736`) and the creation of a task (`agency.js:1889-1894`).

Three consequences follow, and `tools/task_id_test.js` proves each of them. The same work mints the
same id on any board, because the derivation depends on the work alone and not on the board
(`tools/task_id_test.js:79`); two boards seeded independently in scratch directories of their own
hold the same ids in the same order (`tools/task_id_test.js:160`). An id already on the board is
never handed out twice: the base id is the identity's own, and where the board already holds it the
next deterministic variant of the identity is used instead (`task-id.js:59-69`, proved at
`tools/task_id_test.js:104`). And an id is frozen at mint time, so renaming a task never re-derives
it — the rename is performed and the id is unchanged (`tools/task_id_test.js:136`).

This changes nothing about the lifecycle and resource rules this verdict covers. No lane, no
transition, no estimate bound, no capacity ceiling and no assignment rule inspects an id: inside
the engine the id is the key a task is looked up by and nothing more, and the shape of it is not
read at all. Both suites therefore stand as they were, and the two verdicts above remain as they
were written. What does not change either is the rule for a document. A task is still cited by its
title, its role and its phase, and an id is still checked against the live board before it is
written down, because a derived id proves what a task is called and not that the board still holds
it. The ids already on the board keep the random ids they were minted with: there was no
migration, and the id being frozen at mint time is why there was none
(`docs/task-id-determinism-2026-12-05.md:19`).

## Defects

**None found in this pass.** Every rule the office states about these two areas behaved as the
code says it should, and the suites now pin that behaviour. No assertion was written in the form
"this should fail": where the code refuses, the assertion says the code refuses; where the code
allows, the assertion says the code allows.

## Limits

- These suites pin the behaviour the office **has**. They do not decide what the office **ought**
  to do. The capacity ceiling's period — per sprint or board-wide — is still an open question for
  the Product Owner and the Orchestrator, and the suites deliberately test only what the code does
  today.
- The phase walk is pinned against the `PHASES` order as declared in `agency.js`, so a change to
  that order changes what the suite proves; the suite is not an independent statement of the
  pipeline's order.
- "Fully booked" is asserted as "at the ceiling, not over it" at the moment of the dispatch and
  after it. The office's own dispatcher may still leave a role at exactly its ceiling with no room
  for the next task; that is the intended behaviour, not a defect, but it is a real capacity risk
  the board reports rather than one this suite resolves.

## Verification

The Orchestrator ran the whole sweep against an isolated state directory
(`AGENCY_STATE_DIR=/tmp/agency-checks-scratch3`); the office's live state was never a test target.

    agency_state_test        34 passed, 0 failed
    agency_state_merge_test  52 passed, 0 failed
    agency_rules_test       146 passed, 0 failed   (106 before this pass, +40)
    agency_transition_test   99 passed, 0 failed   ( 73 before this pass, +26)
    project_pipeline_test   117 passed, 0 failed
    office_checks_test       31 passed, 0 failed
    capacity_poll_test       10 passed, 0 failed
    bridge_test              44 passed, 0 failed
    office_paths_test        43 passed, 0 failed
    queue_check              10 passed, 0 failed
    metrics_scope_test       27 passed, 0 failed
    sop-consistency-check   307 passed, 0 failed
    deliverable_ref_check    49 passed, 0 failed

**Verdict: accepted.** The lifecycle lanes and the resource rules are pinned by 66 new assertions,
all green, and no defect was found in the areas under test.

## Re-verification — 2026-12-05

All **72 citations** were re-checked on 2026-12-05 against the two suites, by `grep`/`read` on the
exact lines: 36 named assertions and 9 coverage ranges in `tools/agency_rules_test.js`, 26 named
assertions in `tools/agency_transition_test.js`, and the P1-P9 range `:133-679`.
**Two were wrong and are corrected here; the other seventy held.**
- The escalation ladder was cited `:91-125`, but the block ends at `:117` — line 119 starts the
  per-role token budget, which is cited separately. Now `:91-117`.
- The lifecycle-lane citations carried no file; read as written they point into
  `tools/agency_rules_test.js`, where the same numbers name other assertions. Both sections now name
  the file they belong to. No line number changed.

No assertion was touched. `agency_rules_test.js` (146), `agency_transition_test.js` (99) and
`sop-consistency-check.js` (307) ran green against an isolated state directory; the office's live
state was not a test target.

A third pass on 2026-12-05, after the task-id change landed, re-checked the same **72 citations**
against the two suites: every one still names the file and the line where its assertion now lives,
so no citation was corrected this time and no line number moved. The change moved no assertion in
either suite and changed no verdict — the resource rules and the lifecycle lanes remain **met**, and
no defect was found.

## Fourth pass

Role: QA (`qa`), Virtual Office. Date: 2026-12-06. Repo: `/home/opencode/virtual-office`.
Board task: `task_quaxw7` ("Test task lifecycle & resource rules", Review phase, owner `qa`, 8h). The three
earlier passes are left byte-for-byte as they stand; this section is additive: it maps each lane and each
resource rule to the line that decides it, with today's line numbers.

office:board-history-record

### Verdict

The task lifecycle lanes and the resource (capacity) rules are **met**: each lane has one decision point,
and the code decides it as the P-rules require — the review lane has one way in and two ways out
(`agency.js:2520-2527`, `agency.js:2499-2518`), completion outside the lane belongs to the phase walk
(`agency.js:2444-2452`), a task closes only with a deliverable naming what it produced
(`agency.js:2194-2237`, `agency.js:2482-2491`), the acceptor may not be the executor
(`agency.js:2461-2463`), and the capacity ceiling is enforced in one place, the assignment
(`agency.js:2093-2102`), with the same ceiling on the estimate-change route (`agency.js:3138-3152`) and
the committed-hours sum in a third (`agency.js:1313-1319`). No defect was found. One finding is about
the earlier passes, not the code: **their line citations are now stale** — `'an estimate of exactly 0.25
hours is accepted'` now sits at `tools/agency_rules_test.js:582` where the first pass cited `:571`, and
`'an assigned task waits in ready'` now sits at `tools/agency_transition_test.js:694` where it was cited
at `:691`. The drift is not uniform, so no single offset repairs them; the current numbers are here.

### Lanes — where each move is decided

| Lane | From → To | Allowed or refused | Decided at (file:line) |
|---|---|---|---|
| Completion outside the acceptance lane | any status but `review` → `done` | refused — `completion_requires_advance` | agency.js:2444-2452 |
| Acceptance | `review` → `done` | allowed — acceptor, not the executor, deliverable present, gate signed | agency.js:2454-2497 |
| Self-acceptance | `review` → `done` by the task's executor | refused — `self_acceptance_forbidden` | agency.js:2461-2463 |
| Acceptance behind an unsigned phase gate | `review` → `done` | refused — `gate_pending` | agency.js:2468-2477 |
| Acceptance without a deliverable | `review` → `done` | refused — `missing_deliverable` / `missing_deliverable_ref` | agency.js:2482-2491 |
| Changes requested | `review` → `in_progress` | allowed — acceptor only; the lane records the defect | agency.js:2508-2518 |
| Any other exit from the lane | `review` → anything else | refused — `invalid_transition` | agency.js:2499-2506 |
| Lane entry from outside the working state | `ready`/`backlog`/`done` → `review` | refused — `invalid_transition` | agency.js:2520-2523 |
| Lane entry from the working state | `in_progress` → `review` | allowed — the executor or an acceptor; refused for a stranger (`not_the_executor`) | agency.js:2524-2527 |
| Status writes outside the lane | any → `ready`/`in_progress` (work), or `backlog`/`blocked`/`cancelled` (office) | allowed — the owner, the task's role or the office; the office states alone | agency.js:2427-2433, 2532-2546 |
| The phase walk | phase *n* → phase *n*+1 | allowed — one phase at a time; a signed gate is required | agency.js:2169, 2240-2258 |
| Completion through the walk | last phase → `done` | allowed — with a deliverable that resolves | agency.js:2194-2237 |
| A walk that skips a phase | phase *n* → phase *n*+2 | refused — `phase_change_requires_advance` | agency.js:3166-3176 |
| Cancellation | `in_progress`/`review` → `cancelled` | refused — `task_in_progress`; work not started may be cancelled | agency.js:3357-3359, 3341-3365 |

### Resource rules — where each rule is decided

| Resource rule | Behaviour | Decided at (file:line) | Pinned by (suite) |
|---|---|---|---|
| Estimate bounds 0.25h–200h | refused outside the band, accepted on the edge; the points follow the estimate | agency.js:466-467, 1206-1208, 1216-1219, 2009, 3140 | /home/opencode/virtual-office/tools/agency_rules_test.js:582-609 |
| The capacity ceiling | an assignment is refused when committed + estimate exceeds the owner's capacity; free hours are capacity minus committed, floored at zero | agency.js:2093-2102, 2159-2163 | /home/opencode/virtual-office/tools/agency_rules_test.js:621-634, 625-627 |
| The refusal says why | it names the owner and its free hours, and the task is blocked with the reason | agency.js:2095-2101 | /home/opencode/virtual-office/tools/agency_rules_test.js:623-632 |
| Committed hours | the sum of the open tasks' estimates (`ready`, `in_progress`, `review`); a blocked task holds none | agency.js:406, 1313-1319 | /home/opencode/virtual-office/tools/agency_rules_test.js:703-705 |
| Fully booked is at the ceiling | load == capacity with free == 0 is allowed; the next task is refused | agency.js:2094, 1365-1366 | /home/opencode/virtual-office/tools/agency_rules_test.js:696-710 |
| The estimate-change guard | a raise past the owner's ceiling is refused; the task's own hours are replaced, not added twice; an unowned task carries no capacity claim | agency.js:3138-3152 | /home/opencode/virtual-office/tools/agency_rules_test.js:654-688, 573-575 |
| Role eligibility | the owner must hold the task's role, work the phase, not be a manager, and have a subagent | agency.js:1267-1275, 2084-2086 | /home/opencode/virtual-office/tools/agency_rules_test.js:753-757 |
| The dispatcher | staffs the backlog oldest-first; a task with no free hours waits for capacity | agency.js:2129-2157 | /home/opencode/virtual-office/tools/agency_rules_test.js:762-774 |
| The phase walk releases the owner | the owner is cleared and the hours it held are freed | agency.js:2250-2255 | /home/opencode/virtual-office/tools/agency_rules_test.js:737-746 |
| A closed task holds no hours | `done` and `cancelled` leave the committed sum | agency.js:406, 1317 | /home/opencode/virtual-office/tools/agency_rules_test.js:718-722 |
| The role token budget | a role that has spent its daily budget takes no more work; the task is blocked | agency.js:2061-2076 | /home/opencode/virtual-office/tools/agency_rules_test.js:143-174 |

### Verification

Each suite prepares its own isolated state directory through `tools/test-state.js`, so the command touches no live office state; each exits non-zero on failure.

    node /home/opencode/virtual-office/tools/agency_rules_test.js && node /home/opencode/virtual-office/tools/agency_transition_test.js && node /home/opencode/virtual-office/tools/project_pipeline_test.js && node /home/opencode/virtual-office/tools/acceptance_authority_test.js

Check results: the Orchestrator ran the command; its real output is recorded in the board deliverable summary for task_quaxw7.

### Limits

- This pass reads the code and the assertions that pin it; it does not run them. The run outcome is the
  Orchestrator's, and the counts in the earlier passes' verification list are stale — the suites have grown.
- The citation drift is a defect in the verdict document, not in the code: the earlier passes' line
  numbers no longer point at the assertions they name. It is not repaired here, because this pass may
  not edit the earlier passes; the current numbers are in the two tables above.
- Still open, carried forward from the first pass: the capacity ceiling's period (per sprint or
  board-wide); the phase walk is pinned against the `PHASES` order at `agency.js:92`; and the dispatcher
  may still leave a role at exactly its ceiling — intended behaviour, not a defect.
- The suites pin the behaviour the office **has**, not what it **ought** to do.
