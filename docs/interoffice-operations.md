# Interoffice Operations — Harbor Trading ↔ Foundry

## Offices

- **Harbor Trading** (stock office, port 9013): `Mira` Product Owner; `Ella` Tech Liaison.
- **Foundry** (tech office, port 9012): `Kael` Delivery Lead; `Niva` QA/Security/Release.

## Primary contact bridge

`Ella (Harbor) → Kael (Foundry)` is the only day-to-day handoff path.

## Request statuses

1. `project_proposal` — Harbor asks Foundry for development
2. `proposal_ack` — Foundry accepts/returns scope
3. `build_question` — Foundry asks Harbor
4. `status_update` — Foundry progress
5. `delivery_ready` — Foundry says ready for Harbor UAT
6. `uatt_result` — Harbor accepts/rejects with evidence
7. `accepted` / `rejected` / `rework_request`
8. `accepted` closes delivery

## Operating rule

- Development decisions are office-to-office, not owner-to-office, unless they affect owner authority, risk, capital, live trading, credentials or scope/governance.
- Owner escalation happens only at authority boundaries and is marked `ESCALATION REQUIRED`.

## Exchange

Messages are signed envelopes exchanged only over `INTEROFFICE_BRIDGE_SECRET`.
