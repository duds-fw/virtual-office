# P4 Unfinished Work

Acceptance cannot complete while `task_h34q1w` remains unfinished.

`P4` requires every referenced task to be `done` before a project can be
marked done: criteria cannot close on incomplete work, and acceptance
criteria cannot be met by work that has not shipped. Closing a criterion
before its referenced tasks finish would leave the project's done-status
unsupported and unverifiable against evidence.

Therefore:

1. Do not mark any acceptance criterion `met` while `task_h34q1w` is still
   unfinished.
2. Do not transition the project to `done` while `task_h34q1w` is unfinished.
3. Request completion of `task_h34q1w` first; once it is `done` (with its
   deliverable and commit SHA where applicable), re-run acceptance.

Only then can all referenced tasks be verified done and every criterion
closed with evidence.

Produced for task_h34q1w.