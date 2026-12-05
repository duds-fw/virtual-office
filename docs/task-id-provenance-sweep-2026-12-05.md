# Task id provenance sweep — 2026-12-05
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

Result (one line): 152 of the 246 task ids the office's documents cite match no
task on the live board — the board is re-seeded and ids are minted at random at
seed time, so a citation by id cannot survive a re-seed. The live provenance
headers are corrected to cite the work item in words; the historical citations
are reported and left alone, the way the office already treats stale deliverable
refs (`docs/stale-deliverable-refs-2026-12-02.md`). After the pass: 28 ids are
out of the headers, 16 of them no longer cited anywhere, and 133 distinct absent
ids are still cited corpus-wide — every one of them in the owner's record, in a
dated history, or in a document that names the ids it replaced.

## What was measured

The sweep extracted every `task_` id cited in the office's documents and asked
the live board which of them exist as a task. The office's corpus is `docs/*.md`:
the office root has no `README.md`, and `AGENTS.md` cites no task id.

| Measure | Value |
|---|---|
| Distinct ids cited in `docs/*.md` | 246 |
| Tasks on the live board | 222 |
| Cited ids with no task on the board | 152 |
| — of those, strings that are not task ids at all | 3 |
| Genuine absent task ids | 149 |
| Documents citing at least one absent id | 34 of 138 |
| Control (`task_vmztxr`, known present) | `HAS_TASK` |

The three artifacts are `task_evidence.js` (`docs/office-check-inventory-2026-12-03.md`,
`docs/sop-virtual-office.md`), `task_attachment_test.js` (`docs/sop-virtual-office.md`) and
`task_status` (from `task_status_counts` in `docs/office-service-restart-2026-12-02.md`) — a file
name, a file name and a field name, not task ids.

One id is a special case: `task_hkq6yi` still appears in the payload's activity log
(`docs/sprint-2-retrospective.md`, `docs/velocity-history-across-sprints-verification.md`,
`docs/agency-decisions.md`) while no task carries it.

### After the correction pass

| Measure | Before | After |
|---|---|---|
| Distinct absent ids cited in `docs/*.md` | 149 | 133 |
| Documents citing at least one absent id | 34 of 138 | 22 — plus this record |
| Absent ids carried by a live provenance header | 28 | 0 |
| Ids that no longer resolve anywhere in the corpus | — | 16 |

The 28 ids the headers carried are the ones listed in the table below. 16 of them
are now cited nowhere; the other 12 are still cited elsewhere in the corpus, in
the body of a document where they record what the board said on a date. The 133
that remain include the 29 this record names itself, so a sweep that counts this
record as a new defect is measuring its own shadow — which is why the guardrail
below carries a marker that skips it.

## Why an id stops resolving

- Task ids are minted at random at seed time: `'task_' + Math.random().toString(36).slice(2, 8)`
  (`agency.js:729`). Nothing about the work is in the id, so the same work gets a different id in
  every board instance.
- The board is re-seeded, and the office records that itself: "the board was re-seeded several
  times, so earlier ids no longer exist" (`docs/state-persistence.md:3`), "the board was re-seeded
  on 2026-11-09" (`docs/agency-data-model.md:692`), "the office board has since been re-seeded, so
  this revision re-binds every identifier to the code as it stands today"
  (`docs/design-office-board-workload-panels.md:11`).
- The live board's 222 tasks span 2026-10-26..2026-12-05 and its founding tasks are not the seeded
  Sprint 1 titles — `defaultDb()` seeds no tasks at all (`agency.js:513`) — so the current
  instance came from an earlier seed shape than the code that seeds a fresh board.

## What was corrected

Every document's *provenance header* — the office's citation convention — now names the work item
in words instead of an id that resolves to nothing:

| Document | Was | Now |
|---|---|---|
| docs/agency-data-model.md | `task_9i400e` | *Define project & sprint data model* |
| docs/agency-requirements.md | `task_a2tuzq` (previously `task_f9tdsr`), `task_ii7vra` | *Map agency workflow & requirements*; the dated pass label reads "2026-11-09" |
| docs/agency-workflow-requirements-map.md | `task_2qtv1m`, `task_q8zlrm` | *Map agency workflow & requirements*; the previous pass reads "2026-11-09" |
| docs/agency-workflow-requirements.md | `task_2qtv1m` | *Map agency workflow & requirements* |
| docs/deployment-release-report.md | `task_ldim1i` | *Deploy agency release*; the pass label reads "Re-verification 2026-11-09" |
| docs/design-api-identity.md | `task_21zt3o` | the document's own subject |
| docs/design-office-board-workload-panels.md | `task_k80fqb`, `task_fz93cy` | *Design office board & workload panels*; the earlier pass reads "2026-11-09" |
| docs/gated-task-design-verification.md | `task_pxh1z0` | *Gated task design* |
| docs/harbor-shift-check-1793731867667-planning-note.md | `task_k8kc9e` | the title the line already carried |
| docs/office-board-workload-panels-design.md | `task_05d45x`, `task_v32q2m` | the title the line already carried; the pass label reads "Verification (2026-11-09)" |
| docs/office-board-workload-panels-spec-2026-12-05.md | `task_k80fqb` | *Design office board & workload panels* |
| docs/project-sprint-task-data-model-2026-12-05.md | `task_9i400e` | *Define project & sprint data model* |
| docs/project-sprint-task-engine.md | `task_frnyqc`, `task_lsf9qm` | the item the line already named; the pass label reads "Re-verification 2026-11-09" |
| docs/project-task-engine.md | `task_ff1hx6`, `task_eo1iac` | *Implement project/sprint/task engine*; the pass label reads "Verification (2026-11-09)" |
| docs/qa-task-lifecycle-verdict-2026-12-05.md | `task_quaxw7` | the title the line already carried |
| docs/runbook-sla-monitoring.md | `task_wtuj87` | *Runbook & SLA monitoring*; the pass label reads "Re-verification 2026-11-09" |
| docs/security-review-agency-api-2026-11.md | `task_4frrmw` | *Security review of agency API*; the pass label reads "Re-verification 2026-11-09" |
| docs/se-qfial7.md | `task_qfial7` | the heading reads "Development deliverable" |
| docs/state-persistence.md | `task_9i12sl`, `task_5s57bd` | the item the line already named; the pass label reads "Re-verification 2026-11-09" |
| docs/task-lifecycle-resource-rules-report.md | `task_kjxu4t` | *Test task lifecycle & resource rules*; the pass label reads "Re-verification 2026-11-09" |
| docs/token-watch-2026-11-09.md | `task_se9cwb` | the watch name the line already carried; the pass label reads "Re-verification 2026-11-09" |
| docs/ux-cldqav.md | `task_cldqav` | the heading reads "Design deliverable" |
| docs/ux-mgz6qu.md | `task_mgz6qu` | the title the line already carried |

The corrections were confined to the provenance header of each document — the
office's citation convention — and the dated pass labels inside it: 30 lines
across the 23 documents. No body text that records what the board said on a
date was rewritten. After the pass no provenance header names an id the board
cannot resolve: the first five lines of each of the 23 corrected documents and
the first ten lines of the two that keep their ids in the body were checked.

Three file names still carry an id no task has: `docs/se-qfial7.md`,
`docs/ux-cldqav.md` and `docs/ux-mgz6qu.md`. Their headings and headers no
longer cite an id, but the path itself does. Renaming them would break every
reference that names the path — this record names two of them — so the names
stay and the ids inside the files go.

## What was reported and left alone

Every absent id that is still cited falls into one of four kinds. The counts are
the distinct absent ids each document still cites after the pass.

**The owner's record.** `docs/agency-decisions.md` names 20 ids in its decision
entries, and the ratification rows in `docs/role-guidelines.md:1867` and
`docs/sop-virtual-office.md:1159` name the task the owner's ratification came
from (`task_ybbvwd`). Those entries were written when the ids were real;
rewriting the owner's record would falsify it, so the ids are listed here
instead.

**History** — dated records of what the board said on a date, which the office's
precedent leaves alone (`docs/stale-deliverable-refs-2026-12-02.md`):

| Document | Absent ids still cited |
|---|---|
| docs/agency-data-model.md | 25 |
| docs/agency-workflow-requirements.md | 17 |
| docs/design-office-board-workload-panels.md | 16 |
| docs/design-project-pipeline.md | 15 |
| docs/sprint-2-retrospective.md | 13 |
| docs/office-board-workload-panels-design.md | 3 |
| docs/gated-task-design-verification.md | 3 |
| docs/project-task-engine.md | 3 |
| docs/agency-requirements.md | 3 |
| docs/d5-role-derivation-implementation.md | 2 |
| docs/state-persistence.md | 2 |
| docs/agency-workflow-requirements-map.md | 1 |
| docs/task-lifecycle-resource-rules-report.md | 1 |
| docs/project-sprint-task-engine.md | 1 |
| docs/deployment-release-report.md | 1 |
| docs/security-review-agency-api-2026-11.md | 1 |
| docs/velocity-history-across-sprints-verification.md | 1 |

Most of them sit in a dated pass label or a verification heading; the rest are
the requirement traceability in `docs/design-project-pipeline.md`, the dated
pass-label table and the re-seed note in `docs/agency-data-model.md`, the
requirement list in `docs/agency-workflow-requirements.md`, the dated labels in
`docs/agency-requirements.md`, and the verification notes in
`docs/office-board-workload-panels-design.md`.

**Documents that name the absent ids on purpose.** `docs/acceptance-checklist-office-build.md`
(10 ids) and `docs/autonomy-agency-api-wiring.md` (9 ids) list the ids they
replaced, so the ids appear there by design.

**Not ids.** `docs/office-check-inventory-2026-12-03.md`, `docs/sop-virtual-office.md` and
`docs/office-service-restart-2026-12-02.md` cite file names and a field name.

## The rule now

`AGENTS.md` carries the rule in its "Rules for the work itself" section, next to the
drift-verdict rule: a task id is not a stable identifier; a document cites a task by the work
item's own words — its title, its role, its phase — never by an id; and an id in a document is a
claim that has to be checked against the live board before it is written down.

## The checks

The three suites the office runs over the areas this change touches, run against
the final tree:

| Suite | Result |
|---|---|
| `node tools/sop-consistency-check.js` | 307 passed, 0 failed |
| `node tools/agency_rules_test.js` | 146 passed, 0 failed |
| `node tools/agency_transition_test.js` | 99 passed, 0 failed |

`sop-consistency-check.js` reads `docs/sop-virtual-office.md`,
`docs/role-guidelines.md` and `AGENTS.md`, so it covers the new rule; the other
two read no `docs/*.md` at all. Seven prose fixes followed the suite run — the
header of `docs/agency-requirements.md`, the redundant date in
`docs/design-office-board-workload-panels.md`, the dangling title in
`docs/harbor-shift-check-1793731867667-planning-note.md`, and the headings of
`docs/project-sprint-task-engine.md`, `docs/state-persistence.md`,
`docs/ux-cldqav.md` and `docs/ux-mgz6qu.md` — and every one of them is in a file
no suite reads, so the results above stand for the tree as committed.

The commit is documentation only — `docs/` and `AGENTS.md`, no file the office
loads — so it is not staleness and the service is not restarted.

## Not done, and why

- **The minting is still random.** A future re-seed mints new ids for the same work, so the class
  can return. A deterministic id — derived from the project and the item's title — would make a
  citation survive a re-seed. It changes the board's identity model, needs a collision rule, and
  would leave the 222 live tasks on the ids they already have, so it is the office's own work to
  take up rather than a change to make inside a documentation sweep.
- **The guardrail exists now.** `tools/task_citation_check.js` compares every task id the
  office's documents cite with the live board, on the office's own sweep, and a red row names
  the document and the ids it could not resolve. A document that records the board's history
  carries the marker `office:board-history-record`, which the check skips, and three
  owner-authority documents are exempt with their reasons printed by the check. The record is
  `docs/task-citation-check-2026-12-05.md`.

**Correction (2026-12-05).** As of 2026-12-05 an id is derived from the work it names — the
project's name, the task's title, its phase and its role — by the new owner `task-id.js`, so the
statement above describes the state before that change, and the "Not done, and why" item about
random minting is now closed. The tasks already on the board keep the random ids they were
minted with; there was no migration. The rule for a document is unchanged. The record is
`docs/task-id-determinism-2026-12-05.md`.
