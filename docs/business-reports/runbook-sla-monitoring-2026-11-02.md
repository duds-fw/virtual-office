# Runbook & SLA Monitoring — 2026-11-02

## 1. Purpose and scope

This runbook documents how the Virtual Stockbroker office monitors its own
service (the board/API at 9013) and the operating SLAs that govern all
standing patrols, tasks, and evidence. It is owned by Business Enablement
(task `task_fm0rf4`) and binds Operations-led review of the runbooks and
standing patrol tasks defined in `agency.js` and the RACI described in
`docs/agency-decisions.md`.

## 2. Runbooks covered

1. **Settlement reconciliation** (`task_bmnfyl`/standing-reconciliation): verify cash + securities = NAV; report drift.
2. **Compliance patrol** (`task_5yw55b`): expose limits versus fills (positions, leverage, drawdown, trades).
3. **Market-making patrol** (`task_fs87dc`): verify tradable subset (26/28 this tick), bid proxy.
4. **Risk patrol** (`task_g8zfn6`): post-trading risk report (NAV, gross/net, drawdown).
5. **Execution-book patrol** (`task_vvoppy`): ensure open position entries are recorded and current.
6. **Data-integrity patrol** (`task_c8de5c`): validate symbol set/tradability coverage (all markets plus futures).
7. **Portfolio patrol** (`task_26cu89`): consolidate capital, exposure, risk, opportunity, action.
8. **Runbook/SLA patrol** (`task_fm0rf4`): meta-control of runbook currency and SLA adherence.

All patrols must produce exactly one named artifact per tick in
`docs/business-reports/standing-*` and record deliverables on the board
within the same tick.

## 3. SLA cadence, metrics, and ownership

Cadence and target capacities are driven by the board's utilization and
role token budgets reported in `GET /api/agency/workload`:

- Standup SLA: every tick, one hour window for report generation; tasks
  should close (`review` → `done`) within the same tick.
- Review-lane SLA: no task remains in `review` past a tick; a stale review
  starves capacity and blocks new work.
- Capacity SLA: committed hours must not exceed a role's ceiling; excess
  tasks are rebalanced to free same-role agents (or returned to backlog).
- Standing patrols must produce at least one artifact in each tick, and
  no duplicate filenames should occur (append per-tick timestamp).
- Test SLA: `sop-consistency-check` (327/0), business test (latest run),
  agency rules (88/0), transition (52/0), project pipeline (99/0),
  test-state (30/0) should be zero-fail on any touched area.
- Evidence SLA: report docs are committed under `/home/stocks/virtual-office`
  and never include secrets from `/home/stocks/owner.secret`.

## 4. Escalation and incident handling

- Gate-only blocking (pending approval) is escalated to the correct approver.
- A task with `0 free hours` but fully booked owner is not blocked; it is a
  capacity fit and must be executed.
- Over-capacity agents are rebalanced; same-role substitutes are chosen.
- Failed or rejected orders, losses, or incidents are surfaced in reports.
- A defect in the office service routes to its owner role and gets a fix
  and verification, not a task filing alone.
- Uncommitted files are not a deliverable; any artifact without commit is
  rolled back into in-progress.

## 5. Evidence sources and controls

- Cash, risk state and orders: `/home/stocks/state/business-snapshot.json`
- Instrument verdicts: `/home/stocks/state/business-market.json`
- Candidate rules: `/home/stocks/state/business-candidates.json`
- `agency.js` task lifecycle and transition code; `AGENTS.md` governance
- `docs/agency-decisions.md` D10 and related project pipeline rules P1-P9
- Three prior pipeline deliverables (workflow map, data model, portfolio
  construction) for consistency references
- Git history under `virtual-office` (do not run with `state/`)

Controls: data consistency checks, approval gates, capacity, permissions
controls (token), and commit verification ensure all artifacts remain
traceable.

## 6. Implementation roadmap (acceptance criteria)

Phase 1 (current): complete description of all 8 runbooks, SLAs, cadence,
and controls. Acceptance = one doc commit and board task done.

Phase 2 (follow): wire SLA-oriented monitoring into existing board/API
reports (metrics, workload, status lanes) without code yet; add a quarterly
test entry in business reporting. Acceptance = report in `docs/` and metrics
references.

Phase 3 (future): implement SLA monitoring artifact generation automation
on top of existing standing patrol scheduler and board API. Acceptance =
script-owned reports, but risk, security and engine gates must be verified
before promotion.

## 7. Verification

- Changes to this runbook must keep `sop-consistency-check.js` at 327/0.
- Any touched project pipeline or state rules must remain consistent with
  `agency_transition_test.js` and `project_pipeline_test.js`.
- Run the suite before closing the task; if a test fails, fix the drift
  rather than test expectations.

### Notes

- This is the specialist output replacement, written directly by the
  orchestrator because the delegated specialist returned no artifact.
- `task_fm0rf4` (Runbook & SLA monitoring) will be closed once this
  document is committed and evidence tests run.
