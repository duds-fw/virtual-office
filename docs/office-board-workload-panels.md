# Office Board & Workload Panels

Design of the office board and workload panels surfaced in the console, covering the five operator-facing areas that communicate board state, capacity, metrics, gates, and standup.

- Board: task queue by stage, owner, and blocked/gating flags.
- Workload: per-role capacity and utilisation against the 2M/day budget.
- Metrics: velocity, SLA, lead time, and utilisation trend.
- Gates: pending approvals, approver role, and blocking criteria.
- Standup: current-day summary, blockers, and next actions.

Acceptance check: each panel renders its empty, loading, error, and populated states without console errors at 360px and 1280px.
