# Criteria write authority — 2026-12-05

**Author:** the office's Orchestrator (lead). The finding is the security
review's own (SEC-05 in `docs/security-review-agency-api-2026-12-05.md`,
gap G-23 in `docs/agency-requirements.md`); the rule below and its
implementation are the office's answer to it.

**Question.** The office's own security review found that the route which
writes a project's acceptance checklist had no scope or role check. Any
authenticated principal could replace the checklist the contract acceptance is
judged against (P2) — criteria dropped, weakened or substituted. The default
path was the worse one: a replacement resets `met`, `metBy` and `evidence`,
so it silently wiped criteria that had already been verified, which is exactly
the loss the `merge` flag was added to prevent. Who may write the checklist,
and what happens when the caller says nothing about merging?

**Verdict.** Yes, on both counts. The checklist is written by the roles that
may accept the project — the Product Owner and the client — and the authority
comes from the caller the office authenticated, never from a name in the
request body. When the caller says nothing about merging, the write merges if
the project already carries a criterion the office has verified, and replaces
otherwise.

---

## The rule

**The writer is the caller, and the caller must be an acceptor.**
`writeAcceptanceCriteria` requires a caller and refuses without one
(`caller_required`), and it asks `project-pipeline.js` — which already owns the
acceptor list in `isAcceptorAuthorised` — whether that caller's role may
accept. A role that may not is refused with `acceptor_not_authorised`, the
code the SOP's §3.5.5 table already names. The office keeps one acceptor list
rather than two: the rule is asked, never copied.

**A refusal changes nothing.** The authority is checked before the write, so a
refused write never reaches the project. The project keeps its checklist, its
verdicts and its evidence.

**The merge default.** `merge: true` merges, `merge: false` replaces, and an
absent `merge` takes the default: the write **merges** when the project
already carries a verified criterion and **replaces** otherwise. A verified
criterion is one the office has already checked — it carries `verifiedAt`,
which `verifyCriterion` writes and `normaliseCriterion` never does. The
default exists because a replacement drops the verdicts with the criteria: the
verdict belongs to the claim that was checked, so a repeat proposal that says
nothing about merging must not take it back.

**One write path.** `setAcceptanceCriteria` and `mergeAcceptanceCriteria`
remain the internal writes — other modules and harnesses call them, and their
merge semantics are untouched. The new entry point is what decides, and it
calls one of them. The three routes that write the checklist over HTTP all go
through it, each passing the authenticated caller: the acceptance-criteria
route, the accept route and the triage route.

**No new code.** `acceptor_not_authorised` is already one of the SOP's nine
transition error codes, and `caller_required` arrived with the task write
path. The SOP's §3.5.5 table stays at nine rows.

## Where it lives

- `agency.js` — `writeAcceptanceCriteria`: the caller is required, the
  caller's role is checked against the pipeline's acceptor list, the merge
  default is decided by whether the project carries a verified criterion, and
  the write is delegated to `mergeAcceptanceCriteria` or
  `setAcceptanceCriteria`. `carriesVerifiedCriterion` is the one place that
  answers "has the office verified a criterion on this project?".
- `project-pipeline.js` — unchanged. It already owned `isAcceptorAuthorised`;
  the new entry point asks it.
- `server.js` — the acceptance-criteria route, the accept route and the triage
  route call the new entry point with the authenticated caller, and the merge
  flag a body carries is read once, in one place.
- `tools/criteria_authority_test.js` — the harness, and `office-checks.js`
  sweeps it with the office's own checks.

## The proof

`tools/criteria_authority_test.js` is the harness. It covers: a role that may
not accept (`quality_assurance` and `software_engineer`) refused with
`acceptor_not_authorised` and the checklist left alone; a write with no caller
refused with `caller_required` and the checklist left alone; the Product
Owner and the client allowed to write; a write that says nothing about
merging keeping a verified criterion's `met`, `verifiedAt`, `verifiedBy` and
its evidence while adding the new criterion; the same write replacing the
checklist when nothing was verified; `merge: false` replacing even when a
criterion is verified and `merge: true` merging.

The corpus holds a violation, so a green run means something: the same
unauthorised write is shown to **succeed** when it goes straight to the
internal write, so the guard is what stops it. The harness also reads
`server.js` and checks that all three checklist routes call the authorised
write path and that none of them writes the checklist behind it.

Every refusal is checked for what it left alone: a refused write touches
nothing.

## What this does not cover

- The triage route still writes the checklist and the budget, the goal and the
  deadline **before** the transition is authorized, so a refused transition
  leaves the metadata on disk. That is the review's own SEC-06, and it is
  separate work.
- The triage route's other fields still carry no actor check. That is G-07,
  and it is separate work.
- `setAcceptanceCriteria` and `mergeAcceptanceCriteria` remain unguarded
  internal writes. They are the office's own modules and harnesses, not an
  HTTP surface; the guard is at the entry point that the routes use.
- Who may **verify** a criterion is still open. Any authenticated principal
  may still verify one — the review's own SEC-05 names the criteria route's
  authority, and this change closes the write, not the verification.
- The review's remaining findings (SEC-06 to SEC-08, SEC-10 to SEC-12) are
  separate work.
