# Unified Ecosystem — Implementation Checklist
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

## Done (verified)
- [x] Office identity module (office-context.js) for both offices
- [x] Memory store with 3 scopes + access control (memory-store.js)
- [x] Comm orchestrator with governance guards (comm-orchestrator.js)
- [x] HTTP endpoints for identity/memory/comm on both offices
- [x] Tests: office_context, memory_store, comm_orchestrator, interoffice
- [x] Restarted both offices; endpoints verified
- [x] Documentation
- [x] Employee registry enriched with office_id, session mapping, communication policy (employee-registry.js)
- [x] OpenCode session mapping/persistence/recovery (opencode-bridge.js + employee-registry.js): one-to-one bindings survive a restart; a dead session is replaced and the recovery recorded
- [x] Natural conversation continuation through OpenCode sessions (transcript carried into the next turn, same session reused)
- [x] Employee-to-employee messaging activation + participant selection by expertise (ecosystem.js)
- [x] Proactive communication triggers (task/blocker/decision signatures, baseline-first, capped per tick)
- [x] Meeting/discussion workflows (agenda, summary, decisions, action items, follow-up tasks, cross-office turns)
- [x] Slack routing with per-office channels, thread continuity and dedupe (slack-bridge.js + ecosystem.js)
- [x] Cross-office memory access via explicit project participation (linked projects only, participant read, revocation)
- [x] Observability: status counters, audit log, persisted metrics
- [x] Security: allow-listed employee permissions, pending approvals surfaced and never auto-approved, action validation, markers stripped before publishing
- [x] Comprehensive end-to-end tests: tools/e2e_ecosystem_test.js, 20 scenarios, green in both offices
- [x] Server restart keeps the session mapping (verified live on both offices)

## Verified live (2026-12-06)
- Real OpenCode turns in both offices (Orion at Foundry and Harbor), with per-employee sessions persisted and reused after a restart.
- Cross-office meeting `mtg_f825b911629b`: Foundry turn → signed exchange → Harbor turn → resume, ended by the shared two-turn budget.
- Cross-office task delegation: Foundry's Orion sent it, Harbor created `task_kxs1ht`, the result came back, the task was cancelled afterwards.
- Memory isolation, participant authorization and revocation on linked project `proj_xvd3dl`.
- Proactive tick runs without firing the same change twice; no test message was posted to a production channel.

## Open
- [ ] Slack live inbound: blocked — there is no approved non-production channel to post to, and production channels are off-limits. The routing path is covered by the E2E with a fake Slack API.
- [ ] Deployment/rollback procedures: the restart path is in use (systemd + `tools/restart_service.js`), but a rollback has not been exercised end to end.
- [ ] Dedicated prompt-injection audit of the employee turn (actions are validated and permission-checked, but there is no adversarial test corpus yet).

## Notes
- Each office retains its own identity, roster, memory, tasks, workflows.
- Cross-office execution is never direct; it is routed via the interoffice file exchange + comm orchestrator.
