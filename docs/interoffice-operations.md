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

Note: `--interval-ms` is **not** a flag either inbox reads. The interval comes
from `INTEROFFICE_DAEMON_MS`, defaulting to 600000 (10 minutes). The documented
command line happens to produce the same number by accident, not by parsing.

## Current state (verified 2026-10-30)

The bridge is a **half-wired protocol, not a running pipeline**. Three facts
decide whether a request actually reaches Foundry.

**1. Harbor cannot send.** The protocol defines nine message kinds, but only
two are ever emitted by any production code — `proposal_ack` and
`status_update`, both by `foundry-inbox.js`. No production code path calls
`io.send({ from: 'harbor', ... })`. `tools/interoffice_test.js` is the only
sender in the tree. A Harbor request has to be written by hand; the office
cannot originate one from its own board.

**2. Neither bridge runs on a schedule.** Both servers gate the bridge on
`process.env.INTEROFFICE_BRIDGE_SECRET` (`server.js` in each office), and
neither systemd unit sets it, so neither bridge starts with its service. Run
by hand, the daemon works — that is how the only traffic in the log was
produced (2026-10-28, five `project_proposal` messages, one-shot). The
exchange directory `/home/shared/interoffice-exchange/` is empty; every message
it held has been marked processed.

**3. There is no acceptance leg.** `delivery_ready`, `accepted`,
`rejected`, `rework_request`, `uatt_result` and `build_question` are defined
in `interoffice.js` and never emitted. Foundry acknowledges a proposal and
then goes silent: nothing tells Harbor a build finished, nothing lets Harbor
accept it, and the loop has no way to close.

### What a working bridge needs

- A **sender** in Harbor: a path from a Harbor task to a signed
  `project_proposal` envelope with a budget estimate.
- The **secret** in both systemd units, so the bridges run with the services
  rather than by hand.
- **Intake that actually creates a project.** On 2026-10-28, four of five
  proposals fell back to a synthetic `fpr_*` id — meaning
  `createFoundryProject` failed and no project reached Foundry's board. One
  succeeded (`proj_a64wy8`, client `harbor`). The failure was not recorded
  beyond the console.
- The **acceptance state machine**: `delivery_ready` → Harbor's Product Owner
  accepts or requests rework → `accepted` / `rework_request`, with Foundry
  reporting status in between.

### Ownership, for whoever wires it

Harbor owns the business need, the priority and the acceptance. Foundry owns
implementation. A gap in Harbor's *own* domain — a risk tolerance, a
compliance rule, a retention policy — is not a build request and does not
belong to Foundry: Harbor's own `rm` and `bdc` roles own it. A gap that is
*engineered* — a retention index, a compliance queue, TCA instrumentation —
is the shape of work this bridge exists for, and Foundry's engineering roles
are the ones that should build it.
