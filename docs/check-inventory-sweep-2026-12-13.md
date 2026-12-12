# Office check inventory sweep — 2026-12-13

Scope: the office's own check inventory, swept after the 2026-12-12 sweep closed red on
`task_citation_check.js`. The sweep is the office's gate; the red row names the defect.

## Command (reproduce)

The office sweeps on its own cadence inside the running office, and the verdict is read over the
owner's credential:

```sh
curl -s -H "X-Agency-Token: owner.$(cat ~/.config/virtual-office/owner.secret)" \
  http://127.0.0.1:9012/api/agency/checks
```

The same sweep can be run from the shell against the office's own state directory:

```sh
AGENCY_STATE_DIR=/home/opencode/virtual-office/state PORT=9012 node office-checks.js
```

Exit code: `0` — no red checks. `1` — one or more checks red (the red rows are printed). `2` — the
sweep refused to run (another sweep is in flight; two sweeps at once share the harnesses' scratch
directories and report reds that are not defects).

## What the last sweep said

Verbatim from `GET /api/agency/checks` on the running office:

```json
{"phase": "swept", "checks": 63, "passed": 1916, "failed": 3,
 "verdict": "63 checks, 1916 passed, 3 failed (swept 16 min ago, took 279s)",
 "red": [{"check": "task_citation_check.js",
          "guards": "a document cites no task id the board cannot resolve",
          "passed": 10, "failed": 3, "code": 1, "killed": false, "status": "red", "ms": 321}]}
```

One red row: `task_citation_check.js` — the guardrail that a document cites no task id the board
cannot resolve.

## The defect

The guardrail failed on two documents, each citing exactly one task id the live board could not
resolve:

| Document | Cited id |
|---|---|
| `docs/office-board-workload-panels-design-task-an7ckq.md` | `task_an7ckq` |
| `docs/project-sprint-data-model-task-qmrv5c.md` | `task_qmrv5c` |

Root cause: task ids are minted at random at seed time (`'task_' + Math.random().toString(36)
.slice(2, 8)`) and the board is re-seeded, so an id minted on one board instance cannot resolve on
another (`docs/task-id-provenance-sweep-2026-12-05.md`, "Why an id stops resolving"). Both ids are
real work of the office — the Sprint 1 deliverables *Design office board & workload panels* and
*Define project & sprint data model* — but the board instance that minted them is not the board the
guardrail asks. The ids are unresolvable, not wrong.

## The fix, and why the marker was not used

Two treatments are in the office's repertoire, and the office keeps them apart:

- a **live provenance header** names the work item **in words** — the header is a claim the board
  must be able to confirm, so the office does not make a claim it cannot back;
- the marker `office:board-history-record` is for **dated history** — body text that records what the
  board said on a date, where the id is kept for the record and printed by the sweep.

Both offending ids sat in live provenance headers (the document title and the `**Task:**` line).
Commit `60b7e67` stamped them with the marker instead, which keeps the ids in a live header — the
treatment the office's own precedent reserves for history. The precedent for this class of document
is explicit: the 2026-12-05 provenance sweep corrected 23 documents' headers the same way,
including the sibling document `docs/office-board-workload-panels-design.md`, which is the same
work item under its board-scoped name.

So the two headers were corrected to name the work item in words:

- `docs/office-board-workload-panels-design-task-an7ckq.md`
  - title: `# Office Board & Workload Panels — Design (task_an7ckq)` → `# Office Board & Workload Panels — Design`
  - `**Task:** task_an7ckq · owner ...` → `**Task:** *Design office board & workload panels* · owner ...`
- `docs/project-sprint-data-model-task-qmrv5c.md`
  - title: `# Project & Sprint Data Model — task_qmrv5c` → `# Project & Sprint Data Model — *Define project & sprint data model*`

The file names keep the ids: renaming a file breaks every reference that names the path, and the
2026-12-05 sweep reached the same conclusion ("the names stay and the ids inside the files go").
Nothing was falsified — the ids remain in the file names, in git history and in the board record of
the instance that minted them.

## Evidence

The guardrail the red row named, re-run against the running office after the fix:

```sh
AGENCY_STATE_DIR=/home/opencode/virtual-office/state PORT=9012 node tools/task_citation_check.js
```

```
  PASS  the citation rule detects a document that cites an id the board cannot resolve
  PASS  the corpus is every markdown document the office owns
  PASS  the owner's credential is readable
  PASS  the live board answers the owner credential
  PASS  the board payload carries the task list
  PASS  every exemption names a document in the corpus and a reason
  PASS  docs/agency-decisions.md is exempt — the owner's decision log; the ids were real when the decisions were taken — keeps the ids the board cannot resolve: task_21zt3o, ...
  PASS  docs/role-guidelines.md is exempt — the guidelines the owner ratified; the ratification row names the task it came from — keeps the ids the board cannot resolve: task_ybbvwd
  PASS  docs/sop-virtual-office.md is exempt — the procedure the owner ratified; the ratification row names the task it came from — keeps the ids the board cannot resolve: task_ybbvwd
  PASS  67 documents carry the marker office:board-history-record and keep the ids the board cannot resolve
  PASS  every task id the documents cite resolves on the live board (325 ids across 110 documents)

11 passed, 0 failed
```

The documents changed, so the SOP/role-guideline drift check was run as well:

```sh
node tools/sop-consistency-check.js
```

```
323 passed, 0 failed
```

## Full sweep after the fix

```sh
cd /home/opencode/virtual-office && AGENCY_STATE_DIR=/home/opencode/virtual-office/state PORT=9012 node office-checks.js
```

```
63 checks, 1917 passed, 0 failed (swept just now, took 251s)
EXIT:0
```

The office's own cadence sweep agrees, read over the owner's credential:

```json
{"phase": "swept", "checks": 63, "passed": 1917, "failed": 0,
 "verdict": "63 checks, 1917 passed, 0 failed (swept 2 min ago, took 278s)"}
```

No red rows. The guardrail that was red is green, and nothing else broke on the way.

## One note for the next sweep

The office's checks are swept by the office, one harness at a time. Running one of them by hand
*while a sweep is in flight* produces reds that are not defects: a manual run of
`tools/ui_shift_check.js` next to a live sweep timed out on its two live-office reads (the board
and the journal, 30 s each) and reported `the live board task count is unchanged - ? -> ?`, while
the same check was green inside the sweep. Two sweeps at once also share the harnesses' scratch
directories. The sweep is the only sanctioned way to run the set.
