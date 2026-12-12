# Project & Sprint Data Model

**Purpose:** canonical record shapes for `projects[]` and `sprints[]` in `state/agency.json`, as written by `createProject` / `createSprint` in `agency.js`. `active` is a derived alias, never stored.

## Project record (`projects[]`) — `agency.js:1562-1598`

| field | type | default | invariant |
|---|---|---|---|
| `id` | string | `proj_` + 6 base36 | unique; seed `proj_office_build` |
| `name` | string | `Untitled project` | |
| `goal` | string | `''` | goals live here, not in criteria (P2) |
| `client` | string | `internal` | |
| `status` | enum | `registered` (seed `delivering`) | `registered\|triaged\|planning\|delivering\|acceptance\|done\|cancelled`; `active` derived |
| `acceptanceCriteria` | object[] | `[]` | typed checklist (P2); `{id,text,met,metBy[],evidence,verifiedBy[],verifiedRole}` |
| `delivery` | object \| null | `null` | written on entering `acceptance` |
| `budgetHours` | number | `480` | `Number(...) \|\| 480` |
| `dueAt` | number \| null | `null` | |
| `triagedAt` / `acceptedAt` / `closedAt` | number \| null | `null` | stage timestamps |
| `acceptedBy` | matrix role \| null | `null` | acceptor on `done` |
| `ratified` | boolean | `false` | true only when acceptor was `client` |
| `createdAt` | number | now | |
| `handoff` | object \| null | `null` | interoffice record; absent on self-delivered projects |
| `cancelReason` | string \| null | absent | set by server cancel route |
| `legacyStatus` | string | absent | kept only after migration (`migrateProject`) |

Nested criterion shape: `{id, text, met:false, metBy:[], evidence:null, verifiedBy:[], verifiedRole:null}`. Verdict fields are engine-written, never caller-supplied.

## Sprint record (`sprints[]`) — `agency.js:1953-1989`

| field | type | default | invariant |
|---|---|---|---|
| `id` | string | `sprint_` + 6 base36 | unique; seed `sprint_1` |
| `projectId` | string | first project (fallback) | project must exist |
| `name` | string | `Sprint N` | seed `Sprint 1 — Agency Foundation` |
| `goal` | string | `''` | |
| `startDate` | number | now | |
| `endDate` | number | `start + days*86400000` | default 14 days |
| `status` | enum | `active` | `active\|completed` |
| `createdAt` | number | now | |
| `completedAt` | number \| null | absent | set on close |
| `closedReason` | string \| null | absent | set on close |

## Lifecycle / status values

- Project: `registered → triaged → planning → delivering → acceptance → done` (or `cancelled` from any live stage). `planning`/`delivering` are the derived `active` alias.
- Sprint: `active → completed`. Opening a sprint completes the incumbent (one active per project). Project close/cancel closes active sprints (P1b).
- Acceptance: only `product_owner_product_manager` or `client` may accept (P8); the acceptor must not have produced the delivery or verified criteria (P7).

## Invariants (P1–P4) as they apply

- **P1** — a project in `registered`/`triaged` has no active sprint. `createSprint` refuses for those, and for `done`/`cancelled`. A sprint never outlives its project; close happens in the project transition write.
- **P1b** — project close/cancel closes every active sprint of that project (`closeProjectSprints`).
- **P2** — acceptance criteria are typed, falsifiable claims (`isFalsifiableCriterion`); required before leaving `triaged` (`validateChecklist`); verdicts are engine-written (`normaliseCriterion` resets `met/metBy/evidence`).
- **P3** — a task reaches `done` only with a deliverable naming what it produced. Applies to project tasks referenced by criteria.
- **P4** — a project reaches `done` only if every criterion is met, every met criterion has a `metBy` task, and every referenced task is `done` and belongs to the project (`checkDoneGates`).

## Creation flow

1. `createProject({name,goal,client,budgetHours,dueAt,handoff})`: load state; mint id; status `registered`; defaults as above; validate `handoff.to` against `HANDOFF_OFFICES` (`harbor`); unshift; log; save; return project.
2. Stages advance via `transitionProject` / `canTransition`, which enforce P1/P2/P7/P8/P4.
3. `createSprint({projectId,name,goal,days})`: load; require project exists and is not `registered`/`triaged`/`done`/`cancelled`; complete incumbent active sprint; mint id; default name `Sprint N`; `endDate = now + (days||14)*86400000`; unshift; log; save; return sprint. Returns `{ok:false,reason,errors}` on refusal.
4. `closeSprint(id,{reason})`: only from `active`; sets `completed`/`completedAt`/`closedReason`.

## Example records (seed)

Project:
```json
{"id":"proj_office_build","name":"Build the Virtual Office to work like a real agency","goal":"Transform the 3D virtual office into a real agency: projects, sprints, approval gates, standups, client feedback, escalation, metrics, workload and resource management.","client":"internal","status":"delivering","budgetHours":480,"createdAt":1796986416295,"acceptanceCriteria":[],"delivery":null,"dueAt":null,"triagedAt":null,"acceptedAt":null,"closedAt":null,"acceptedBy":null,"ratified":false,"handoff":null}
```

Sprint:
```json
{"id":"sprint_1","projectId":"proj_office_build","name":"Sprint 1 — Agency Foundation","goal":"Ship the agency core: project/sprint model, resourced workload, approval gates.","startDate":1796986416295,"endDate":1798196016295,"status":"active","createdAt":1796986416295,"completedAt":null,"closedReason":null}
```