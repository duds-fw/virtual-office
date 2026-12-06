# Unified AI Virtual Office Ecosystem — Foundation

## Offices
- Foundry (office_id: `foundry`, port 9012, root `/home/opencode/virtual-office`)
- Harbor (office_id: `harbor`, port 9013, root `/home/stocks/virtual-office`)

## New modules (both offices)
- `office-context.js` — single owner of office identity (OFFICE_ID, peers, memory namespace).
- `memory-store.js` — three scoped memory tiers: employee private, office shared, cross-office shared. Access enforced here.
- `comm-orchestrator.js` — unified communication orchestrator: conversation state, participant selection, turn/cooldown/dedup/idempotency guards, loop detection, audit log.

## New API endpoints (both offices)
- `GET /api/office/identity`
- `GET/POST /api/memory/employee`
- `GET/POST /api/memory/office`
- `GET/POST /api/memory/cross`
- `POST /api/comm/conversation`
- `GET /api/comm/conversations`
- `POST /api/comm/conversation/:id/message`

## Cross-office collaboration
- Existing interoffice file exchange (interoffice.js) retained for project proposals/deliveries.
- New comm orchestrator routes conversations; cross-office participants are tracked but execution stays in the owning office (no direct agent execution across offices).

## Memory isolation
- Employee private memory is readable only by the same employee (or same-office owner).
- Office shared memory is readable by same-office participants.
- Cross-office shared memory is readable only by listed participating offices.

## Governance
- Max turns per conversation, per-agent turn cap, cooldown, content dedup, idempotency keys, loop warnings, pause/complete/escalate.

## Tests
- `tools/office_context_test.js`
- `tools/memory_store_test.js`
- `tools/comm_orchestrator_test.js`
- `tools/interoffice_test.js`
