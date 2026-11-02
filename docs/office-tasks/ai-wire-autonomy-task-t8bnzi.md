# API-demo baseline — autonomy → agency (task_t8bnzi)

- Tick fires via POST /api/autonomy/tick; GET /api/autonomy/status and /api/autonomy/budget expose usage and kill-switch state.
- Tick closure surfaces: agency.state() read; PATCH /api/agency/task/<id> deliverable; POST /api/agency/task/<id>/status move; POST /api/agency/advance at last phase (deliverable required).
- Board API auth: X-Agency-Token owner.<secret> via owner token; cookie is browser-only; server-side callers carry no Origin; no fallback from bad header to cookie.
- Delegation endpoints: dispatchBacklog staffs ready tasks; autonomy delegates to owner subagents under maxConcurrentRuns=3; blocked work resolves via POST /api/agency/escalation/<id>/resolve.
- No secret in reports: S13 logs only method/path/principal/status; owner secret never printed or persisted in state/agency.json.
- Unattended safety: in-flight serialization, .autonomy_stop kill switch, hourly/daily rate+token caps, 2-min queue drain bounded, recovery of stale sessions (10 min) and stalled delegations (5 min).
- Identity from token: actingRole derives from agencyCaller.matrixRole; gate approval (approve scope) requires a provisioned role holder, owner token rejected.
- All autonomy calls loopback only (HOST 127.0.0.1); CORS no wildcard; payoff before any state write is the board re-read on 409 conflict.
