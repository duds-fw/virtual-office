# se-engineered-work-task-q3qhet

Baseline documented against `docs/project-sprint-task-engine.md` (state-only pass):

- **`agency.js`** — sole in-memory state holder and domain engine: `db` object, all validation/mutation, activity log, single `save()`. Callers never touch state files; refuse-don't-repair semantics.
- **`project-pipeline.js`** — pure stage machine: legal transitions plus invariants P1–P9; `canTransition` returns a verdict and mutates nothing.
- **Gate enforcement** — Development (`design_approval`) and Deployment (`security_signoff`) gates are checked in `advanceTask`/`approveGate`; an unapproved next-phase gate returns `gate_pending`; gates persist as `<id>: OID`+`_by`/`_byAgent`/`_at`.
- **Deliverable requirement before done** — last phase advance requires a non-blank deliverable summary (`missing_deliverable`), and `code` kind requires `ref` (`missing_deliverable_ref`); P3/P4 completion gates recorded.
- **SOP 327/0** — baseline references no refactoring of office SOP; no production code edited; no shell; isolated verification via `AGENCY_STATE_DIR` temp dir.
- Verified by inspection only; suites (`tools/agency_transition_test.js`, `tools/agency_rules_test.js`, `tools/project_pipeline_test.js`) not executed.