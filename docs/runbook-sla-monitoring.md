# Runbook & SLA monitoring

Scope: operations-phase monitoring and runbook for agency service.

## SLA commitments

- Board availability target 99.5% during office hours.
- Task state persistence: successful save on every mutation; zero silent data loss.
- Autonomy loop: respects stop file, budget caps, and never modifies config.
- Daily token watch: one task/day max; read-only proposals.

## Monitoring checklist

- Process health: node server alive, port responding 200.
- State file: parseable JSON, task/sprint arrays valid, recent modification timestamp.
- Utilization: percent and over-allocated roles (none expected > 100%).
- Token spend: per-role usage vs 1,000,000 role budget; orchestrator must stop delegating when exhausted.
- Escalations: count and age; level progression; unresolved list (currently no closer endpoint).
- Capacity drift: committed hours vs ceilings after each tick.

## Incident response

1. Stop work/mutations: create `.autonomy_stop` if necessary.
2. Capture state backup and logs.
3. Revert bad commit or restore state backup.
4. Notify owner/client with checksum of state + commit.
5. Record lesson in docs/retrospective.

## SLA report template

- Date, mode (live/idle), uptime samples, mutations succeeded/failed,
  blocked tasks, over-allocated roles, token usage by role, unresolved escalations, runbook actions.
- Include any degraded capacity and forecast.

Definition of done: monitoring checklist operational; rollback rehearsed; owner notified of exceptions.
