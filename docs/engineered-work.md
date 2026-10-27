# Engineered Work

This document records a single Development-lane task owned by the software engineer, estimated at six hours, tracked through the office pipeline from in-progress to done with a `code` deliverable carrying its commit SHA.

- State handling: all task state changes go through the office API and server-held memory; never edit JSON state files while the server is running, and commit code locally before the task leaves `in_progress`.
- Validation: raw input is checked at the HTTP edge with stable error codes, roles are derived from server state, and acceptance criteria remain typed boolean claims with evidence.
- Gate: the task passes only with a `deliverable` naming what it produced, and the code is recoverable by DevOps/SRE before security sign-off.

Acceptance check: the change is committed locally, a browser-reachable surface is verified through playwright when applicable, and the task is closed as `done` with `deliverable.ref` set to the commit SHA.