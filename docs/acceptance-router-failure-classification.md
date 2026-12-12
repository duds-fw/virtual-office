<!-- office:board-history-record -->
# Acceptance review — task_ou2uy5: classify provider failures

Task: `task_ou2uy5` — *Classify provider failures so a transient failure does not park the working free model route* (owner `aie`, phase Design).
Delivery under review: commit `22a3c1a` (`model-router.js`, `tools/model_router_test.js`).

Acceptance is two acts: an independent review produces the evidence, the Orchestrator
accepts or requests changes against it. The reviewer was a `code-reviewer` delegate with
no shell access; it read `model-router.js` and `tools/model_router_test.js` and judged
the delivery against the task brief. The reviewer did not produce the delivery, and the
Orchestrator did not write the delivery's code.

## Verdict of the first review: REQUEST CHANGES

The brief's six points were found to be met: the classification lives in one function
(`classifyFailure`, with the effects applied in `noteFailure`), `probeCandidate()` and
`recordOutcome()` both route through it, `noteRefusal()` keeps its contract, the
`healthy === false` skip is gone from `selectModel()`, the new constant and function are
exported, and the test file carries the four proving cases without weakening an existing
one. The reviewer confirmed the new cases are real proofs and not tautologies: the retry
case manipulates the exhaustion window instead of waiting, and the "not for the whole
cooldown" assertion fails under the old behaviour.

Three defects were found in the delivery:

1. **High — an exhausted route can still be selected as the last resort.**
   `selectModel()`'s last-resort branch filtered the candidates by `served > 0` and a
   `lastChecked` age, but not by the exhaustion window. A candidate that a quota refusal
   had just exhausted, and that had served before, could therefore be returned as the
   selected model while it was exhausted: the office kept calling the account the quota
   rule is meant to park.
2. **Medium — `econnreset` and `socket hang up` were classified as local.**
   The `local` kind exhausts no candidate and preserves the health flag, on the grounds
   that the office's own CLI was unreachable. A reset or a hung-up socket is not proof of
   that, so a provider-side broken route was hot-retried instead of parked.
3. **Low — the quota rule was duplicated.** `noteRefusal()` guarded on `isQuotaError()`
   while `classifyFailure()` also decides the quota kind.

The low defect was judged a duplication of one predicate, not a behaviour change; the two
had to agree for the quota rule to hold, and they did. It was nevertheless closed, because
the classifier is the single place that decides what a failure is, and `isQuotaError()`
stays exported and unchanged for `server.js`, which calls it directly.

A fourth point the reviewer raised — that a success never clears a candidate's
exhaustion window, so a recovered route stays parked for the remainder of the cooldown —
was deliberately not changed. A candidate is only selected when it is not exhausted, so
the route is picked up as soon as its window closes; and clearing the window on success
would un-park one model of a provider whose account was refused, which is the very
behaviour the quota rule exists to prevent.

## Resolution

The three defects were put back to the `aie` delegate as an exact change request (the
`researcher` subagent, the delegate named for that owner): the exhaustion filter on the
last-resort branch, the narrowing of the `local` pattern, and the guard of `noteRefusal()`
moved onto the classifier, each with the proving test case to add.

## Resolution verified

The `aie` delegate (`researcher`) closed all three defects:

- `selectModel()`'s last-resort filter now also requires `c.exhaustedUntil <= nowTs`, so an
  exhausted route is never returned as the selected model.
- `isLocalError()` is narrowed to `could not reach server|econnrefused|connection refused`;
  `econnreset`, `socket hang up` and `epipe` now classify as `transient` and park that
  candidate for one minute.
- `noteRefusal()` asks the classifier (`classifyFailure(message) !== 'quota'`) instead of
  repeating the quota predicate. `isQuotaError()` stays exported and unchanged for
  `server.js`.

The delegate added 13 checks for those three defects (an exhausted-but-served candidate is
not the last resort; `ECONNRESET` and `socket hang up` are transient while an unreachable
CLI stays local; `noteRefusal()` is true for a quota message and false for a transient
one) and weakened none.

The delivery also carries the shared-probe-budget rule for the free candidates (a free
candidate reached after the ladder's probe budget is spent is skipped, not marked failed),
which was part of the same delivery and was left in place by the change request.

Verification run by the Orchestrator at the office root after the fix:
`node tools/model_router_test.js` → **74 passed, 0 failed**; `sop-consistency-check.js`
307 passed, 0 failed; `agency_rules_test.js` 99 passed, 0 failed; `agency_transition_test.js`
65 passed, 0 failed; `project_pipeline_test.js` 117 passed, 0 failed; `bridge_test.js`
44 passed, 0 failed; `office_paths_test.js` 17 passed, 0 failed; `queue_check.js`
10 passed, 0 failed; `metrics_scope_test.js` 27 passed, 0 failed.

## Final verdict: ACCEPTED

The brief's six points hold, the three review defects are closed with proving tests, no
existing case was weakened, and the checks are green. The delivery is committed locally in
the office root; the closing commit SHA is in the task's deliverable record.
