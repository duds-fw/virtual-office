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

- `proj_ctkjjx` (initiation): 0 of 17 criteria met. The close-out chain is
  `task_4z4k9s` (initiation report) → `task_bxhnbl` (decisions and findings)
  → `task_b1xpip` (ADR-0005..0007) → `task_79n4ol` (traceability matrix) →
  `task_tlxjfu` (criterion verification) → `task_6uawzp` (PO delivery and
  acceptance) → owner ratification.
- `proj_uhg7tj` (MVP): 0 of 14 criteria met. The code tasks are in flight;
  `task_0keod8` (module services), `task_zmiot4` (real test suite),
  `task_5yast9` (deployment proof), `task_x8oxhh` and `task_3cdfpt`
  (frontend screens) and `task_z0i7ip` (implementation verification) follow
  them in creation order.
- `ac_17` (no application code before the approval of 2026-11-06) is proven
  from the git history, never from the working tree: the implementation
  project writes in `backend/` and `frontend/` today.
