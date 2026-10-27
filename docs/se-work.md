# SE Work

This document records the Software Engineer task for the "Self accept test" project (Development phase, 5h): deliver the implementation that makes the project's acceptance criteria falsifiable and verifiable, within budget and under the office's invariants, with evidence left for QA.

Implementation notes:

- State handling: changes go through the server-side state, never edit JSON files on disk while the server holds state in memory; writes stay atomic and backward compatible with legacy records migrated on read per P1.
- Validation: every trust boundary is validated and refused with the stable error codes, free-text verdicts and caller-supplied outcomes are rejected, and roles are derived from server state only.
- Gate: no task leaves `in_progress` without a commit for code deliverables, the commit SHA goes in `deliverable.ref`, and client-visible changes are verified in a real browser before acceptance.

Acceptance check: project reaches `done` only when every criterion is `met` with `metBy[]` evidence and every referenced task is done.