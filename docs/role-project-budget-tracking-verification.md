# Role Project Budget Tracking Verification

## Verdict

All three claims pass. Workload exposes per-role capacity and committed hours; project budgets persist in `budgetHours`; metrics supports both office and explicit project scope via `metrics(projectId)`. No commands were run; evidence below is read-only file inspection.

## Evidence

### 1. Workload — per-role capacity and committed hours

- `agency.js:476-482` — `loadFor(agentId)` filters tasks where `t.ownerId === agentId && OPEN_STATUSES.includes(t.status)` and sums `estimateHours`; this is the committed hours.
- `agency.js:484-500` — `workload()` returns one entry per roster member with `...a` (therefore `capacityHours`), plus `loadHours`, `freeHours`, `utilization`, and token fields.
- `agency.js:1614` — `state()` includes `roster: workload()`, so the board/API exposes the workload view.
- `server.js:2604-2607` — `GET /api/agency/workload` returns `{ roster: agency.workload() }`.
- `public/index.html:1541-1572` — `renderWorkload` reads `m.loadHours` and `m.capacityHours` and renders `${loadHours}/${capacityHours}h`.

### 2. Project budget persistence

- `agency.js:510-523` — `createProject` stores `budgetHours: Number(budgetHours) || 480` on the project record; the value travels with `d.projects`.
- `agency.js:705-720` — `projectDetail(projectId)` returns `{ ...project, ... }`, so `budgetHours` survives in API output.
- `briefing.js:259-295` — `budgetReport(state)` reads `p.budgetHours` and sums done vs. open task estimates per project.

### 3. Metrics — office/project scope

- `agency.js:1460-1467` — `metrics(projectId)` is documented as project-scoped; no id resolves to the office's active project.
- `agency.js:1474-1490` — resolves the named project, then `scopeTasks = pid ? tasks where projectId === pid : tasks`.
- `agency.js:1494-1500` — current sprint is selected only among that project's sprints.
- `agency.js:1501-1512` — velocity is filtered by `s.projectId === pid`.
- `agency.js:1528-1598` — throughput, defects, SLA and lead time use scoped done/open tasks; `project` and `projects` fields expose pipeline progress.
- Caveat: utilization and token counters remain office-wide by design because capacity is shared across projects; these are labelled office-level fields rather than project attributions.

## Reconciliation

No divergence found between the three claims and the code. One caveat is intentional, not a defect: project-scoped metrics intentionally retain office-wide utilization/token fields because role capacity is shared.