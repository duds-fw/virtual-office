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

The bridge runs **with the services**: both systemd units carry
`INTEROFFICE_BRIDGE_SECRET`, so each office starts its bridge when it starts
and syncs it every ten minutes (inbox first, then outbox). The commands below
are for running one leg by hand — a one-shot pass, or a daemon on a different
schedule.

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

Note: `--interval-ms` is **not** a flag either inbox reads. The interval comes
from `INTEROFFICE_DAEMON_MS`, defaulting to 600000 (10 minutes). The documented
command line happens to produce the same number by accident, not by parsing.

## Current state (verified 2026-11-02)

The bridge is a **running pipeline in both directions**. Both offices send
through one file each, both services carry the bridge secret, and the
acceptance leg exists end to end.

**Who sends what.**

| Direction | Sender | Messages |
|---|---|---|
| Harbor → Foundry | `harbor-outbox.js` | `project_proposal`, `uatt_result`, `accepted` / `rework_request` / `rejected` |
| Foundry → Harbor | `foundry-outbox.js` | `delivery_ready` |

Every message Harbor sends goes through `harbor-outbox.js`; every message
Foundry sends goes through `foundry-outbox.js`. The inboxes receive and
record, the outboxes send. There is no second sender for either office.

**How a request travels.**

1. A project on Harbor's board carries `handoff: { to: 'foundry' }` and the
   client's own typed acceptance checklist.
2. `harbor-outbox.js` sends it as a signed `project_proposal` carrying that
   checklist and the budget estimate. A request without a checklist is not
   sent: it could not be accepted later.
3. `foundry-inbox.js` adopts the request onto the Foundry project that is
   already open for it, or creates a Foundry project with `client: 'harbor'`
   and a Planning task. The checklist is merged, never replaced, so a repeat
   request does not clear a criterion that was already verified.
4. When the Foundry project enters `acceptance` and its own done gate holds,
   `foundry-outbox.js` sends `delivery_ready` with the criterion verdicts, the
   deliverables and the hours.
5. Harbor's inbox checks the delivery against the checklist the request was
   sent with and records the verdict on the project. A criterion the delivery
   does not meet is unmet — the delivery gets no benefit of the doubt.
6. `harbor-outbox.js` sends the verdict back: `uatt_result` and then
   `accepted`, `rework_request` or `rejected`. Foundry's inbox closes the
   project, returns it for rework, or cancels it.

**The handoff record.** A project carries the interoffice record of the
request: `requested → proposed → delivered → accepted | rework_requested |
rejected`. The states are the same in both offices, and a state may only move
along those edges. The record lives on the project, because the project *is*
the request.

**The bridge runs with the services.** Both systemd units carry
`INTEROFFICE_BRIDGE_SECRET`, so `server.js` starts the bridge when the office
starts and syncs it every ten minutes: the inbox first, then the outbox, so
a delivery that arrived tonight is answered in the same pass.

**Proof.** `tools/bridge_test.js` in each office exercises the leg that
office owns, over a scratch exchange and a scratch board:
`node tools/bridge_test.js`.

### Ownership, for whoever wires it

Harbor owns the business need, the priority and the acceptance. Foundry owns
implementation. A gap in Harbor's *own* domain — a risk tolerance, a
compliance rule, a retention policy — is not a build request and does not
belong to Foundry: Harbor's own `rm` and `bdc` roles own it. A gap that is
*engineered* — a retention index, a compliance queue, TCA instrumentation —
is the shape of work this bridge exists for, and Foundry's engineering roles
are the ones that should build it.
