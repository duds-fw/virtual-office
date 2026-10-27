# SE Work — Development (software_engineer, 5h)

This work item covers the software engineering implementation for the Development stage under the `software_engineer` role, budgeted at 5 hours, and delivers a focused, accepted change with evidence.

- State handling: edit only the files named in the brief; never touch `state/` or live service files, and commit the change before the task leaves `in_progress`.
- Validation: validate raw input at trust boundaries and use stable office error codes; refuse caller-supplied verdicts.
- Gate: pass the Development gate with a `deliverable` of kind `code` carrying the commit SHA in `deliverable.ref`.

Acceptance check: task closes only with a commit SHA in `deliverable.ref` and the change verified by the project's checks.