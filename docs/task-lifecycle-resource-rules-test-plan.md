# Task lifecycle & resource rules — test plan

Scope: verify the agency task lifecycle and resource/capacity rules documented in
`agency-data-model.md` (invariants B1–B9) and the review-lane rule (D3).

## Automation plan

- Runner: `node --test tools/agency_transition_test.js` and any new spec files.
- Isolate state: `AGENCY_STATE_DIR=/tmp/agency-transition-test` so live office state
  is never touched.
- One isolated state dir per suite; clear it before every run.
- Assertions via plain `check()`/`must()` (no external test framework) with exit code.

## Invariants matrix

| Invariant | Expected asserted behaviour |
|-----------|----------------------------|
| B1 sprint/project binding | `createTask` mismatch returns `sprint_project_mismatch`; unknown sprint/project rejected |
| B3 status vocabulary | `setTaskStatus` refuses strings outside {backlog, ready, in_progress, review, blocked, done, cancelled} |
| B4 legal transitions | `in_progress→review` only; `review→done/in_progress` only; gate pending blocks `done` |
| B5 capacity | assignTask refuses `committed + estimate > capacity`; commit only OPEN_STATUSES tasks; blocked tasks excluded from load |
| B6 gate entry | advance refuses Development without `design_approval`, Deployment without `security_signoff` |
| B7 advance shape | phase += 1; role re-derived; status ready; ownerId null; blockedReason cleared; startedAt backfilled |
| B8 done terminal | advance in last phase stamps completedAt; normal status write outside review cannot close |
| B9 escalations | resolvedAt writer and endpoint (gap) |
| D3 review lane | only executor submits; acceptor leaves it; self-accept forbidden; deliverable required to close |

## Test cases by area

1. Status transitions: reject invalid status; reject closing outside lane; missing deliverable;
   blank summary; gate pending in review; changes_requested resets lane.
2. Review lane: submit from in_progress by owner/executor; reject by stranger; two exits only;
   verdict recorded in acceptanceStatus.
3. Gates: unsigned gated phase cannot close; signed gated phase closes; `approveGate` role filter.
4. Capacity: over-limit assign rejected with escalation; reassignment false double-count fix; blocked
   load excluded; blockedHours visible.
5. Role eligibility: default role table; auto-assignment to phase-qualified free agent.
6. Assignment: explicit ownerId path enforces same eligibility and capacity rules (B5-20).
7. Phase advance: non-final mutates phase/role/status/owner/blockedReason; last phase terminal + deliverable.
8. Acceptance deliverable: code requires ref; doc/decision ok; refusal leaves task untouched.
9. Persistence/standup: local date helper; standup read purity; corrupt file non-destructive.

## Coverage targets

- 100% of transition matrix edges in §3 of design doc.
- ≥1 negative test per invariant B1–B9.
- No live `/api` calls; all assertions against `agency.js` via isolated state file.

## Gaps

- Escalation resolution endpoints are missing (B9 unenforced) — test the recorded shape only.
- Standup read side-effects (writes) not yet removable from `state()` without engine change.
- Role-derivation ordering defect (D5) persists for advanced tasks — assert known-wrong routing only until fix.

Definition of done: all B1–B9 covered; `node --test` green on isolated state; every gate scenario has one negative test; no unverified claim.
