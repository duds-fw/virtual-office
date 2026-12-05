# Task citation check — 2026-12-05

**Author:** the office's Orchestrator (lead), from the harness the engineering
delegate wrote and ran. The measurements are the delegate's; this document is
the record of them, not a second measurement. The self-test and the standing
rule were added by the Orchestrator in the next tick, when the check's first
green run showed that it had never caught anything.

**Question.** A document cites a task id; the board re-seeds and mints new ids
for the same work, so an id that was real resolves to nothing. The sweep of
2026-12-05 measured that class and recorded that nothing compared a
document's citations with the live board, so the class could grow again
between sweeps. Should the office compare them itself, and what does it leave
alone?

**Verdict.** Yes, and it now does. `tools/task_citation_check.js` runs in the
office's own sweep: a document that cites an id the live board cannot resolve
is a red row that names the document. One marker keeps a record's ids; three
owner-authority documents are exempt, with their reasons printed by the check.
And the check proves it can fail: it exercises its own rule against a corpus
it controls before it reads the real corpus, so a green run means the rule
catches a violation and not only that the corpus is clean.

---

## The rule

A document cites a task by the work item's own words — its title, its role, its
phase — never by an id. An id in a document is a claim, and the claim is
checked against the live board before the document is written down. The check
is mechanical:

1. The corpus is every `*.md` under `docs/` (recursively) plus `AGENTS.md`.
2. An id is `task_` and exactly six lowercase alphanumerics, not followed by a
   word character, a dot or an underscore. File names (`task_evidence.js`,
   `task_attachment_test.js`) and field names (`task_status_counts`) are names,
   not ids.
3. The board's ids come from `GET /api/agency/state`, with the owner's
   credential read from the file `office-paths.js` owns and put on the wire in
   the form `tools/ui_browser.js` builds. The secret is never printed, never
   logged and never written to a file. `state/agency.json` is never read: the
   running office's ids live only in the running office.
4. A document citing an id the board does not hold is a **red row** that names
   the document and the ids, unless the document carries the marker below, or
   it is one of the three exemptions.

A missing prerequisite is a failure, not a quiet pass: an office that cannot
be reached, a credential that cannot be read, or a payload without a task list
is a failed check, so a green run always means the property was proved. And a
check that cannot fail is not a check: the rule is exercised against a corpus
the harness controls before the real corpus is read, so a green run means the
rule catches a violation as well as passing a clean one.

## The marker

A document that keeps its ids for the record carries one line, immediately
after its first heading:

```
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->
```

The marker is not a way to silence a red row quietly — the check prints how
many documents carry it, and the count is part of the sweep's verdict.

## The three exemptions

Declared in the harness next to the rule that uses them, and printed by the
check with the ids each one keeps. An exemption nobody can see is an
exemption nobody can challenge.

| Document | Why it is exempt |
|---|---|
| `docs/agency-decisions.md` | the owner's decision log; the ids were real when the decisions were taken |
| `docs/role-guidelines.md` | the guidelines the owner ratified; the ratification row names the task it came from |
| `docs/sop-virtual-office.md` | the procedure the owner ratified; the ratification row names the task it came from |

These three are never rewritten. The owner's record is not the office's to
falsify.

## The twenty documents that carry the marker

Each of them records what the board said on a date, or names the ids it
replaced, so its ids are kept for the record and are reported rather than
corrected:

`docs/acceptance-checklist-office-build.md`, `docs/agency-data-model.md`,
`docs/agency-requirements.md`, `docs/agency-workflow-requirements-map.md`,
`docs/agency-workflow-requirements.md`, `docs/autonomy-agency-api-wiring.md`,
`docs/d5-role-derivation-implementation.md`, `docs/deployment-release-report.md`,
`docs/design-office-board-workload-panels.md`,
`docs/design-project-pipeline.md`, `docs/gated-task-design-verification.md`,
`docs/office-board-workload-panels-design.md`,
`docs/project-sprint-task-engine.md`, `docs/project-task-engine.md`,
`docs/security-review-agency-api-2026-11.md`, `docs/sprint-2-retrospective.md`,
`docs/state-persistence.md`, `docs/task-id-provenance-sweep-2026-12-05.md`,
`docs/task-lifecycle-resource-rules-report.md`,
`docs/velocity-history-across-sprints-verification.md`.

The sweep that measured the class is
`docs/task-id-provenance-sweep-2026-12-05.md`.

## The checks

The commands the office runs over the areas this change touches, run against
the final tree:

| Command | Result |
|---|---|
| `node tools/task_citation_check.js` | 11 passed, 0 failed |
| `node tools/office_checks_test.js` | 31 passed, 0 failed |
| `node tools/sop-consistency-check.js` | 307 passed, 0 failed |
| `node tools/agency_rules_test.js` | 146 passed, 0 failed |
| `node tools/agency_transition_test.js` | 99 passed, 0 failed |

The harness's two missing-prerequisite paths were measured on the final tree: a
dead port gives 3 passed, 1 failed and exit 1 — the office did not answer
(ECONNREFUSED) — and an unreadable credential gives 2 passed, 2 failed and
exit 1 — the credential could not be read (ENOENT), so there was no credential
to offer the office. Neither output carries the secret: the credential is read
into the token and never printed.

### The check proves it can fail

A green run over a corpus that holds no violation proves only that the rule
does not fire on a clean corpus, and a rule that never fires is
indistinguishable from a rule that works. So the harness exercises its own
rule against a synthetic corpus before it reads the real one: a document citing
an id the board does not hold must come back an offender, a document carrying
the marker and a document the exemptions list must not, and a document citing
only ids the board holds must come back clean. Those ids are synthetic and
belong to no board, and they are written in the harness rather than in this
document — a document that cited them would be the very red row the check
reports.

The office has proved its harnesses non-vacuous before, by measuring one
against the code it was written to catch
(`docs/office-service-restart-2026-11-27.md`,
`docs/qa-verification-token-collection-reliability-2026-11-27.md`). Here the
same proof is kept inside the harness, because a citation check cannot be
measured by reverting code: the subject of the rule is the documents, so the
violation has to be a document. What was missing was that the citation check
had never been measured against anything it was meant to catch, so nothing had
proved it could.

## The inventory

The harness is swept by the office, so the office's own check surface grew by
one: 47 files under `tools/` are swept, 12 are excluded with a reason, 59 in
all. `office-checks.js` owns the inventory, and `tools/office_checks_test.js`
holds both directions — a file under `tools/` that is neither swept nor
excluded is a defect the check reports.

**Correction (2026-12-05).** The inventory grew by one file again when
`tools/task_id_test.js` was added — the harness that proves the id derivation
— and once more when `tools/task_authority_test.js` was added — the harness
that proves the write path consults its caller — so 49 files under `tools/`
are swept now. The rest of the paragraph stands as it was measured.

## What is not covered

- **The minting is still random.** A future re-seed mints new ids for the same
  work, so the class can return. A deterministic id — derived from the project
  and the item's title — would make a citation survive a re-seed. It changes
  the board's identity model, needs a collision rule, and would leave the 222
  live tasks on the ids they already have, so it is the office's own work to
  take up rather than a change to make inside a citation guard.
- **A re-seed turns live ids into red rows.** That is the check working, not
  the check failing: after a re-seed, every document that cites an id the new
  board does not hold is a red row until it is marked or its citation is
  rewritten in words. The marker is the honest way to keep a dated record.
- **The check proves resolution, not identity.** An id that resolves is an id
  the board holds; it does not prove the document means the work the id names.
  That remains the writer's judgement.

**Correction (2026-12-05).** As of 2026-12-05 an id is derived from the work
it names — the project's name, the task's title, its phase and its role — by
the new owner `task-id.js`, so the statement above describes the state before
that change, and the item about random minting under "What is not covered" is
now closed. The tasks already on the board keep the random ids they were
minted with; there was no migration. The rule for a document is unchanged: an
id in a document is still a claim to be checked against the live board. The
record is `docs/task-id-determinism-2026-12-05.md`.
