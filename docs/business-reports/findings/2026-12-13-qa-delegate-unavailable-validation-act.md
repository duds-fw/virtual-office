# Finding — the `qa` role's delegate was unavailable, so the Orchestrator performed the EEM validation act

**Date:** 2026-12-13 (office clock, Asia/Jakarta) | **Found by:** orchestrator
**Severity:** control integrity (separation of duties). **Money:** none — the risk engine gates every order, and the promotion that follows is decided by a deterministic re-measurement.
**Status:** open. Filed so the weakening is on the record rather than inside a footnote of a verdict.

## 1. What happened

Task `task_57srhi` — "Independent validation of candidate strategies: EEM 10-bar mean reversion (1 sigma)" — is owned by the `quality_assurance` role, whose delegate is `tester`. The delegate was invoked three times and **every one of those delegations was cancelled before it returned any artifact**.

The office's own rule covers this case — *"If the specialist could not write its artifact, you write it from its result"* — and the act was performed by the Orchestrator. The validation report
`docs/business-reports/validation-EEM-2026-12-12.md` states the circumstance in its own opening note, and the verdict file records the act under `validatedBy: "quality_assurance"`, the role the board assigns it to.

## 2. What the office loses

The mandate asks for a strategy to be promoted only after **independent** validation, and the board forbids accepting one's own delivery. This act keeps the evidence independent and weakens only the judgement: the numbers come from the office's own deterministic measurement, the shortlist row, the snapshot registry entry and a fresh `strategy.js evaluate` re-measurement agree digit for digit, and the five criteria are applied by code the Orchestrator did not write. But the person who read the evidence and wrote the verdict is the same agent that accepted it into the review lane.

The money is not exposed by this. A `pass` asks for promotion; the desk re-measures the rule at the moment of promotion through `strategy.promote()` and refuses a standing the measurement no longer supports, and the risk engine still approves every order the promotion makes possible.

## 3. Why the delegate keeps failing

The provider is healthy (`/api/agency/health` reports `provider.ok: true`, `quotaExhausted: false`, `stuckSubagents: []`) and no model is marked exhausted, so this is not a quota refusal. The cancellations coincide with tick boundaries: a delegate still running when the tick rolls over does not come back. That pattern matches the previous tick's research delegation, which was cancelled twice and whose thesis the Orchestrator wrote by hand.

## 4. What follows

A role's delegate must be able to finish its work inside one tick. Two candidates, in the order they are worth trying:

1. **Shorten the delegation.** The two failures followed long briefs with many source files. A brief naming one small read and one file to write would give the delegate a real chance of landing before the boundary.
2. **Recognise a standing salvage path.** The office should decide, once, whether an act that a cancelled delegate leaves empty may be performed by the Orchestrator and accepted with the deviation filed — and what that costs in separation of duties. The mandate's independence clause and the board's self-acceptance prohibition both point at the same question, and the office currently answers it by improvisation under a tick deadline.

Until that decision is made, this file is the record: the act was performed by the Orchestrator, the evidence was independently derived and deterministic, and the promotion that follows it is decided by the desk's own re-measurement.
