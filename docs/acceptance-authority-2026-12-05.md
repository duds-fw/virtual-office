# Acceptance authority — 2026-12-05

**Author:** the office's Orchestrator (lead). The finding is the security
review's own (SEC-04 in `docs/security-review-agency-api-2026-12-05.md`,
gap G-03 in `docs/agency-requirements.md`); the rule below and its
implementation are the office's answer to it.

**Question.** The office's own security review found that the acceptance path
did not know who verified a criterion. The verify route passed `body.verifiedBy`
into the engine, the engine stored it beside the verdict, and the acceptance
guard never read it: P7 compared the acceptor only with the roles behind the
tasks a met criterion happened to cite, and that set was the caller's to choose.
So the same role could verify a criterion and then accept it — the one thing
the split of acceptance into two acts exists to prevent. Should the office
record the verifier it authenticated, and may the verifier accept?

**Verdict.** Yes, on both counts. The office records the caller it
authenticated and never a name in the request body; and the acceptor must
differ from every role that delivered the project and from the role that
verified its criteria. The guard reads the board rather than the request, so a
caller cannot point a criterion at somebody else's task to buy an acceptance it
has no right to.

---

## The rule

**The verifier is the caller.** `verifyCriterion` requires a caller and
refuses without one (`caller_required`). The criterion records that caller's
id and matrix role in `verifiedBy` and `verifiedRole`. `opts.verifiedBy` is
deliberately not read: a body that names the verifier forges the trail of who
stood behind a criterion, and the office's own rule is that a write records
what the office did, not what the caller asked for.

**The acceptance guard is board-derived.** `project-pipeline.js` owns it in
`acceptanceRefusal`, and it refuses in three cases with one reason code
(`self_acceptance`) — because the SOP knows one rule and the code must not
know three:

1. the accepting role produced a **delivery** of this project (SOP-3.2, first
   sentence). The roles come from the board: this project's tasks that carry a
   deliverable or are done. The project filter mirrors `checkDoneGates`, so
   another project's work is never counted and a task bound to no project
   counts.
2. the accepting role produced the **evidence** behind a met criterion (P7).
3. the accepting role **verified** the met criteria itself (SOP-3.2, second
   sentence — the gap G-03 names).

The `metBy` attestation may only make the guard stricter, never weaker: it can
add a producer, never remove the delivery the acceptor carried.

**Order.** `isAcceptorAuthorised` (P8) is checked first, so a role outside the
acceptor list is told `acceptor_not_authorised` rather than `self_acceptance`.
Both acceptance edges carry the guard — `delivering → acceptance` and
`acceptance → done` — because a project that cannot be accepted cannot be
closed either.

**No new code.** `self_acceptance` and `criterion_unverified` are already two
of the SOP's nine transition error codes, and `caller_required` arrived with
the task write path. The SOP's §3.5.5 table stays at nine rows.

## Where it lives

- `agency.js` — `verifyCriterion`: the caller is required, `verifiedBy` and
  `verifiedRole` are written from it, and the verdict record is cleared when a
  request for changes reopens the claim (the verdict belonged to the claim
  that was checked).
- `project-pipeline.js` — `deliveryRoles` and `acceptanceRefusal`, the two
  acceptance edges in `canTransition`, and the two fields in
  `normaliseCriterion`, so a checklist may not arrive carrying a verdict.
- `server.js` — the verify route passes the authenticated caller and drops
  `body.verifiedBy`.
- `tools/acceptance_authority_test.js` — the harness, and `office-checks.js`
  sweeps it with the office's own checks.

## The proof

`tools/acceptance_authority_test.js` is the harness. It asks every action
twice — once at the acceptance edge and once at the closing edge — because a
rule that holds on one edge and not on the other is not a rule. Each case
names who delivered the work, whose task the criterion cites, who verified it
and who is trying to accept, and each refusal is asserted to carry its reason
code and to have changed nothing.

The corpus is the board the harness builds itself, so a green run shows the
rule firing on a violation the harness controls, not that it stayed quiet on
an empty board. The cases cover: the delivering role refused, the verifying
role refused, a role outside the acceptor list refused with the other code, an
acceptor that carried neither refused by nobody, a forged `metBy` that cannot
buy the acceptance the delivery took away, and a forged `verifiedBy` that
neither taints the record nor steals the acceptance.

The harnesses that verified criteria without a caller were rewritten to act as
the role that checks them: `tools/project_pipeline_test.js`,
`tools/agency_transition_test.js` and `tools/bridge_test.js`.

## What this does not cover

- `metBy` is still the verifier's attestation of which task proves the claim.
  The review's remedy asks for it to be derived server-side from the tasks
  linked to the criterion; this change does not derive it. What it removes is
  the review's consequence — a producer could accept its own work by pointing
  `metBy` elsewhere — because the guard now reads the deliveries from the
  board. Deriving `metBy` itself needs a link from a criterion to its tasks
  that the data model does not carry yet.
- The verifier is still not required to be a role other than the deliverer,
  which is what SOP-3.9 says. Enforcing it needs a refusal code of its own, and
  the SOP's table has nine rows that the office does not add to quietly.
- Who may call the verify endpoint at all is a separate finding (SEC-05): any
  authenticated principal may still verify a criterion, and the office's next
  pass is the criteria route's own authority.
- The review's remaining findings (SEC-05 to SEC-08, SEC-11, SEC-12) are
  separate work.
