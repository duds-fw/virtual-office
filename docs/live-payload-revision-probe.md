# Live Payload Revision Probe
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

Task: `task_qt02i7` (Sprint 1 — Agency Foundation, Planning, PO)

## Probe
- Checked the live autonomy/tick payload delivered to the orchestrator in this session.
- Confirmed payload includes: sprint summary, open/blocked counts, utilization, open escalations, sop consistency, office checks, service drift, standup counts, open_work list, review_lane, token budget/spend, pending owner decisions.
- Confirmed board commands in payload point to the live office API and require `X-Agency-Token` auth.
- Observed drift note surfaced by payload (`service_drift` reported STALE when serving SHA != tree SHA).

## Result
Live payload revision is present and actionable for autonomous ticks; fields required for dispatch/acceptance decisions are included. No payload-format defect found in this probe.
