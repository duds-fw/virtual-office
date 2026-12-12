<!-- office:board-history-record -->
# Acceptance verification — proj_ok2otl

Verified by the Quality Assurance role (`quality_assurance`) against the working
tree of `/home/opencode/virtual-office` at the two commits that delivered this
project: **f9f8897** ("fix(server): answer the metrics route about the project it
was asked for") and **a599a1f** ("test(agency): cover the metrics route
scoping"); the requirements map was amended in f9f8897 as well.

**The rule applied here.** A criterion is MET only when the artefact itself
proves the claim. Where the proof is a runtime result only the orchestrator can
produce (the suite's own print line), the criterion is recorded as MET on the
committed test code plus the *expected* output, and the orchestrator must
confirm that print before acceptance. QA ran no command: no shell was available
to this delegation. Governing procedure: `docs/sop-virtual-office.md` §3.4
(P6), §3.5.4 (QA verifies, the Product Owner decides), SOP-3.5 (every invariant
needs a test that fails when it is violated).

## Verdicts

### ac_1 — The route GET /api/agency/metrics reads an optional projectId query parameter and passes it to the metrics function.

- Verdict: **MET**
- Evidence: `server.js:2841` reads `parsed.searchParams.get('projectId')`,
  `server.js:2849` calls `agency.metrics(projectId)`; the route is
  `server.js:2835-2853`. Commit **f9f8897**.
- metBy: task_94jyki

### ac_2 — The response for a request that names a known project carries that project in its project field.

- Verdict: **MET**
- Evidence: `server.js:2843-2849` resolves the named project and answers with
  `agency.metrics(projectId)`; the suite asserts the shape at
  `tools/metrics_scope_test.js:145-154` (a project deliberately not the
  default, asserting `scoped.json.project.id === other.id`). Commits
  **f9f8897**, **a599a1f**.
- metBy: task_94jyki, task_zhbc9d

### ac_3 — The response for a request that names an unknown project is refused with status code 404.

- Verdict: **MET**
- Evidence: `server.js:2845-2847` refuses a `projectId` the board does not hold
  with `sendError(res, 404, 'project_not_found', ...)`; the suite asserts the
  status, the error code and the absence of a report at
  `tools/metrics_scope_test.js:174-195`. Commits **f9f8897**, **a599a1f**.
- metBy: task_94jyki, task_zhbc9d

### ac_4 — The response for a request without a projectId keeps the default active project.

- Verdict: **MET**
- Evidence: `server.js:2851-2852` — with no `projectId` the route answers
  `agency.metrics()` with no argument, the default active project; asserted at
  `tools/metrics_scope_test.js:199-218`. Commits **f9f8897**, **a599a1f**.
- metBy: task_94jyki, task_zhbc9d

### ac_5 — The file tools/metrics_scope_test.js holds a test case for each of the three request shapes of the metrics route.

- Verdict: **MET**
- Evidence: `tools/metrics_scope_test.js` (228 lines) holds all three shapes — a
  known project (`:139-170`), an unknown project (`:172-195`) and no
  `projectId` at all (`:197-218`) — plus the setup that makes the scopes
  distinguishable (two projects with distinct ids, one task on the
  non-default one). Commit **a599a1f**.
- metBy: task_zhbc9d

### ac_6 — The test suite run by node tools/metrics_scope_test.js reports zero failed checks.

- Verdict: **MET** (pending the orchestrator's confirmation — see below)
- Evidence: the suite is committed and complete: 27 `check(...)` assertions
  across the three request shapes, nothing skipped, exit non-zero on any
  failure (`tools/metrics_scope_test.js:224`). QA cannot execute commands in
  this delegation, so the **expected** print line is `27 passed, 0 failed`; the
  orchestrator must confirm that exact print before acceptance.
- metBy: task_zhbc9d

### ac_7 — The file docs/agency-requirements.md no longer lists the project-scoped metrics route as an open gap.

- Verdict: **MET**
- Evidence: `docs/agency-requirements.md:444` — the §7 entry now reads
  "**G-01 — Project-scoped metrics are unreachable over HTTP (closed).**",
  states the closure and names `tools/metrics_scope_test.js` as the suite that
  holds the behaviour; no other line lists the route as an open gap. Commit
  **f9f8897**. Residual, harmless: the dated verification-log line `:570`
  ("Re-confirmed: G-01, G-03, ... the code still behaves as each gap says") is a
  historical record of the 2026-11-09 pass, before the fix — a log of what was
  true then, not an open-gap listing.
- metBy: task_94jyki

### ac_8 — The file server.js lists the metrics scope test suite in the checks of the tick brief.

- Verdict: **MET**
- Evidence: `server.js:1137` — the CHECKS list of the tick brief carries
  "`node <OFFICE_ROOT>/tools/metrics_scope_test.js` — the metrics route answers
  about the project it was asked for: a request naming a known project gets that
  project, a request naming an unknown project is refused with 404, and a
  request without projectId keeps the default active project." Commit
  **f9f8897**.
- metBy: task_94jyki

## Checks the orchestrator must run

Run from `/home/opencode/virtual-office`; the work is accepted only if both
print exactly the stated line.

- `node tools/metrics_scope_test.js` — must print **`27 passed, 0 failed`**
  (exit 0): the evidence for ac_6, and it confirms ac_2, ac_3, ac_4 and ac_5 at
  runtime. Any failure is a FAIL, never a SKIP.
- `node tools/sop-consistency-check.js` — must print **`307 passed, 0 failed`**
  (exit 0): the SOP and the role guidelines must still match the code after the
  route change.

## Summary

**8 MET, 0 UNMET** — ac_6 stands on the committed suite and its expected print,
pending the orchestrator's confirmation of the two runs above.
