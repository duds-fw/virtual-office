# Unified AI Virtual Office Ecosystem

## Offices
- Foundry (office_id: `foundry`, port 9012, root `/home/opencode/virtual-office`)
- Harbor (office_id: `harbor`, port 9013, root `/home/stocks/virtual-office`)

Each office keeps its own identity, roster, sessions, private memory, culture and workflows. `office-context.js` is the owner of that identity; `office-paths.js` (Foundry) / `site-paths.js` (Harbor) owns the paths.

## Modules (both offices)
- `office-context.js` — office identity: OFFICE_ID, peer offices, names, state root.
- `memory-store.js` — three scoped memory tiers: employee private, office shared, cross-office shared. Access is enforced here, not by callers.
- `comm-orchestrator.js` — conversation state, participant selection, turn/cooldown/dedup/idempotency guards, loop detection, audit log.
- `employee-registry.js` — the unified employee record (office_id, employee_id, role, expertise, session mapping, Slack identity, communication policy, memory namespace, permission scope) with one-to-one session bindings persisted to `state/employee-sessions.json`.
- `opencode-bridge.js` — creates/asks/deletes the real OpenCode sessions the employees run in, and accounts their tokens.
- `ecosystem.js` — the communication layer: employee turns, actions, Slack intake, interoffice inbox, proactive activation, memory context, permissions.
- `ecosystem-routes.js` — the HTTP contract for the ecosystem (the server keeps auth; this module decides what an authenticated caller may do).
- `meetings.js` — meeting record: agenda, participants, decisions, action items, follow-up tasks, summary, cross-office turns.
- `slack-bridge.js` — Slack polling and posting (one bot, per-office channel).

## API endpoints (both offices)
Identity and memory:
- `GET /api/office/identity`
- `GET/POST /api/memory/employee`
- `GET/POST /api/memory/office`
- `GET/POST /api/memory/cross`

Employees and permissions:
- `GET /api/comm/employees`, `GET /api/comm/employees/:id`
- `GET /api/comm/permissions`, `POST /api/comm/permission/reply`

Conversations:
- `POST /api/comm/conversation`, `GET /api/comm/conversations`, `POST /api/comm/conversation/:id/message`
- `POST /api/comm/discussion`, `GET /api/comm/discussion/:id`
- `POST /api/comm/message` (one synchronous employee turn)

Meetings:
- `GET/POST /api/meetings`, `GET /api/meetings/:id`
- `POST /api/meetings/:id/{agenda,participant,decision,action-item,follow-up,summary,close,session}`

Ecosystem controls:
- `GET /api/ecosystem/status`
- `POST /api/ecosystem/slack/poll`, `POST /api/ecosystem/proactive`, `POST /api/ecosystem/interoffice/tick`

Authentication is `X-Agency-Token: <principal>.<secret>`; each office accepts only its own credential store.

## Cross-office collaboration
- The signed file exchange (`interoffice.js`) carries four ecosystem kinds: `employee_message`, `meeting_turn`, `task_delegation`, `task_delegation_result`. Each payload carries `conversationId`; each office keeps its own copy of the conversation under the shared id.
- `hopsLeft` bounds an `employee_message` exchange; a meeting's turn budget is shared through the envelope so a cross-office meeting terminates.
- The inboxes (`foundry-inbox.js`, `harbor-inbox.js`) skip ecosystem kinds; the ecosystem owns them.
- Cross-office memory is only for really linked projects (Foundry: `client === 'harbor'`; Harbor: `handoff.to === 'foundry'` with a partner project), and only listed offices may read it. Revocation removes access.

## Governance
Max turns per conversation, per-agent hourly cap, cooldown, content dedup, idempotency keys, loop warnings, pause/complete/escalate. Employee actions are a strict last-line `ACTION: {json}` validated against the employee's permission scope and communication policy; markers are stripped before publishing. A permission request is surfaced to the office and is never auto-approved.

## Slack
One bot in the office workspace. Each office handles only its own channel; inbound is polled (`conversations.history` + `conversations.replies`), the first poll marks the channel read, the bot's own messages are skipped, and a thread keeps one conversation. Slack DMs are unavailable with the current scopes.

## Tests (both offices)
- `tools/office_context_test.js`
- `tools/memory_store_test.js`
- `tools/comm_orchestrator_test.js`
- `tools/interoffice_test.js`
- `tools/ecosystem_test.js`
- `tools/meetings_test.js`
- `tools/e2e_ecosystem_test.js` — 20 end-to-end scenarios over the real modules with only the outside world faked

## Live verification
Recorded in `docs/unified-ecosystem-checklist.md` (2026-12-06): real turns in both offices, session persistence across restarts, a cross-office meeting, cross-office task delegation, memory isolation/authorization/revocation, and a stable proactive tick.
