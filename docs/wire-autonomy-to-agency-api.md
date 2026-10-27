# Wire autonomy to agency API

Purpose: bridge the autonomy layer into the agency API so the office's self-driving loop (tick, routing, queue, health, budget) is observable and controllable through the same endpoints clients and roles already use — no second side channel.

## Integration areas

- **Tick endpoint** — expose a manual/periodic autonomy tick (`POST /api/agency/autonomy/tick`) so a run can be advanced on demand and observed step-by-step instead of waiting for the loop's own cadence.
- **Model routing** — surface the model-routing table (which role runs on which model and why) through `/api/agency/models` so routing decisions are inspectable rather than baked into provider config.
- **Queue** — publish queued autonomy work items (pending tasks, deferred decisions) via `/api/agency/models` and the workload endpoints so queued state is first-class, not implicit in memory.
- **Health** — merge autonomy subsystem health (provider up, queue depth, stuck subagents) into `/api/agency/health`, single source of truth for liveness.
- **Budget** — feed autonomy spend (per-role tokens, cost) into the existing budget/metrics surfaces (`/api/agency/metrics`, `/api/agency/savings`) instead of a separate ledger.

## Acceptance check

Autonomy is wired when a single `GET /api/agency/health` returns ok and a manual tick advances at least one queued task, evidenced by `/api/agency/models` showing a non-empty routing decision and a changed queue count.
