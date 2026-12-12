<!-- office:board-history-record -->
# Ppipeline project endpoint verification

Project: `proj_m84bzj` ("Ppipeline")
Criterion `c1`: "GET /api/agency/project/:id returns project detail with delivery"

## Evidence

- Endpoint exercised: `GET /api/agency/project/proj_m84bzj` with the office
  owner credential.
- Response project status: `acceptance`.
- Response includes `delivery`: `{"summary":"Implemented endpoints",
  "items":["server.js changes"]}`, i.e. a summary string and an items
  array, matching the contract asserted by the criterion.
- Response includes the standard project fields (id, name, goal, status,
  acceptanceCriteria, budgetHours, etc.), so the detail payload is present.

## Verdict

Met, by `task_ar9igd` (this verification capture), with the above evidence.

## Project `proj_l5e69u` ("Demo pipeline")

Criterion `ac1`: "GET /api/agency/project/:id returns project detail"

### Evidence

- Endpoint exercised: `GET http://127.0.0.1:9012/api/agency/project/proj_l5e69u`
  with the office owner credential.
- Response: HTTP 200, body `{"ok":true,"project":{...}}`.
- The project object carried the keys acceptanceCriteria, acceptedAt,
  acceptedBy, active, budgetHours, client, closedAt, createdAt, delivery,
  dueAt, goal, handoff, id, name, progress, ratified, status, triagedAt —
  i.e. the project detail record, including the `delivery` field.

### Verdict

Met, by `task_q83j91` (this verification capture), with the above evidence.

## Project `proj_u2cghd` ("Owner Board UI")

Criterion `ac1`: "GET /api/agency/project/:id returns the project record with its delivery field"

### Evidence

- Endpoint exercised: `GET http://127.0.0.1:9012/api/agency/project/proj_u2cghd`
  with the office owner credential, after the delivery was recorded.
- Response: HTTP 200, body `{"ok":true,"project":{...}}`.
- The project object carried the keys acceptanceCriteria, acceptedAt,
  acceptedBy, active, budgetHours, client, closedAt, createdAt, delivery,
  dueAt, goal, handoff, id, name, progress, ratified, status, triagedAt.
- The `delivery` field held a summary — "Owner Board UI shipped in commit
  d1eff66c: one readable console page for tasks, phases, gates, decisions,
  budget and capacity instead of raw JSON on the API." — and the items
  ["public/index.html board shell and responsive pass", "task view with phase
  grouping and agent representation", "work activity and collaboration
  visibility"].
- Response project status: `acceptance`.

### Verdict

Met, by `task_l3tzay` (this verification capture), with the above evidence.
