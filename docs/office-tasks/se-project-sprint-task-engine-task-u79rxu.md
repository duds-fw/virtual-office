# Task U79RXU — Engine Baseline Summary

- Engine phases (task): Planning → Implementation → QA → Deployment → Operations.
- Two approval gates: `design_approval` (gates Development) and `security_signoff` (gates Deployment).
- Task statuses (B3): backlog / ready / in_progress / review / blocked / done.
- Deliverable P3: a task reaches `done` only with a `deliverable` naming what it produced.
- Project done P4: a project reaches `done` only when every acceptance criterion is met by a `done` task of that project.
- Acceptance criteria: typed binary checklist (`met: boolean`, `metBy[]`); QA marks, Product Owner accepts.
- Mutations: `advanceTask`, `approveGate`, `createTask`, `updateTask`, `assignTask`, `setTaskStatus`, `transitionProject`.
- Boundary: `agency.js` holds state/logic; `server.js` is HTTP edge; `project-pipeline.js` is pure stage machine; `activity-journal.js` is append-only record.
- Refuse-don't-repair: failed preconditions return `{ ok, reason }` and leave state untouched; single atomic `save()` per mutation.
- Tests: `node --test tools/*_test.js` with isolated `AGENCY_STATE_DIR`; verdict codes asserted over thrown errors.
