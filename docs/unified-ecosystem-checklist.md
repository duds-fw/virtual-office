# Unified Ecosystem — Implementation Checklist

## Done
- [x] Office identity module (office-context.js) for both offices
- [x] Memory store with 3 scopes + access control (memory-store.js)
- [x] Comm orchestrator with governance guards (comm-orchestrator.js)
- [x] HTTP endpoints for identity/memory/comm on both offices
- [x] Tests: office_context, memory_store, comm_orchestrator, interoffice
- [x] Restarted both offices; endpoints verified
- [x] Documentation

## Remaining (large, next phases)
- [ ] Employee registry enriched with office_id, session mapping, communication policy (agency.js roster)
- [ ] OpenCode session mapping/persistence/recovery endpoints wired to orchestrator
- [ ] Natural conversation context continuation via OpenCode sessions
- [ ] Employee-to-employee messaging activation + participant selection by expertise
- [ ] Proactive communication triggers (task/blocker/deadline/dependency)
- [ ] Meeting/discussion workflows (agenda, summary, decisions, action items)
- [ ] Slack routing: office-specific + shared channels, threaded conversations
- [ ] Cross-office memory access via explicit project participation (wired to interoffice projects)
- [ ] Observability: unified metrics, health checks, structured logs, retries, dead-letter
- [ ] Security: prompt injection defenses, secret isolation audit, human approval gates
- [ ] Comprehensive end-to-end tests (20 listed scenarios)
- [ ] Deployment/rollback procedures

## Notes
- Each office retains its own identity, roster, memory, tasks, workflows.
- Cross-office execution is never direct; routed via interoffice file exchange + comm orchestrator.
