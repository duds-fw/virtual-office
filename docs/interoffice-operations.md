# Interoffice Operations — Harbor Trading ↔ Foundry

## Offices

- **Harbor Trading** (stock office, port 9013): `Mira` Product Owner; `Ella` Tech Liaison.
- **Foundry** (tech office, port 9012): `Kael` Delivery Lead; `Niva` QA/Security/Release Gate.

## Full roster

### Harbor Trading (stock office)

| Office ID | Role | Call name |
|---|---|---|
| hermes | Operations Dispatch | Echo |
| po | Product Owner | Mira |
| be | Market Intelligence | Rhea |
| da | Quantitative Analyst | Quinn |
| aie | AI Research Engineering | Nova |
| se | Trading Systems | Gabe |
| trader | Trading Desk | Tessa |
| mm | Market Maker | Max |
| rm | Market Risk & Limits | Asha |
| bdc | Broker-Dealer Compliance | Paula |
| soc | Security Operations | Sven |
| ux | Research Interface | Uma |
| de | Data Platforms | Dexter |
| dba | Data Governance | Diana |
| dso | DevOps/SRE | Devon |
| ce | Cloud Engineer | Celia |
| iti | IT Infrastructure | Ivan |
| ns | Network & Security | Nina |
| fin | Settlement & Reconciliation | Finn |
| qa | Independent Validation | Quincy |

### Foundry (tech office)

| Role | Call name |
|---|---|
| Engineering Director | Oren |
| Orchestrator (office-wide autoloop) | Orion |
| Delivery Lead | Kael |
| QA / Security / Release Gate | Niva |
| Engineering implementation | Evan |
| Data engineering | Dana |
| Infrastructure / DevOps | Igor |
| Product intake reviewer | Mila |

## Primary contact bridge

`Ella (Harbor) → Kael (Foundry)` is the only day-to-day handoff path.

## Request statuses

1. `project_proposal`
2. `proposal_ack`
3. `status_update`
4. `build_question`
5. `uatt_result`
6. `delivery_ready`
7. `accepted`, `rework_request`, `rejected`

## Ownership rules

- Harbor owns business need, priority, acceptance.
- Foundry owns implementation execution and release engineering.
- `Mira` accepts or rejects delivery.
- `Oren` deploys.
- `Nina/Niva` own security/release gates.
- `Asha` owns Harbor risk/compliance boundaries.
- `Finn` reconciles business and technical deltas.

## Operating rule

- Development decisions are office-to-office, not owner-to-office, unless they affect owner authority, risk, capital, live trading, credentials or scope/governance.
- Owner escalation is reserved for authority boundaries and is marked `ESCALATION REQUIRED`.

## Exchange

Messages are signed envelopes over `INTEROFFICE_BRIDGE_SECRET`.

## Running the bridge

Foundry side:
```sh
INTEROFFICE_BRIDGE_SECRET="$secret" \
AGENCY_STATE_DIR=/home/opencode/state \
node foundry-inbox.js --daemon --interval-ms=600000
```

Harbor side:
```sh
INTEROFFICE_BRIDGE_SECRET="$secret" \
AGENCY_STATE_DIR=/home/stocks/state \
node harbor-inbox.js --daemon --interval-ms=600000
```

One-shot test:
```sh
INTEROFFICE_BRIDGE_SECRET="$secret" AGENCY_STATE_DIR=/tmp/test node harbor-inbox.js
```

## Current state (verified 2026-11-02)

The bridge runs in both directions, with the services. This office sends
through `foundry-outbox.js` — `delivery_ready`, when a project handed to
Harbor has entered `acceptance` and its own done gate holds — and receives
through `foundry-inbox.js`, which turns a Harbor proposal into staffable work
and closes the project on the client's verdict. Harbor sends through
`harbor-outbox.js`.

A request is adopted onto the Foundry project that is already open for it
rather than duplicated, and the checklist is merged rather than replaced, so
a repeat request never clears a criterion that was already verified.

The handoff record on the project is the same in both offices:
`requested → proposed → delivered → accepted | rework_requested | rejected`.

`docs/harbor-stafffoundry-bridge-plan.md` §10 records the implementation and
`node tools/bridge_test.js` proves the Foundry leg.
