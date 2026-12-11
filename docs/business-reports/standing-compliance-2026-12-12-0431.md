# Compliance Patrol — 2026-12-12 04:31

**Task:** task_r2uxio (Standing compliance patrol) | **Owner:** bdc (Broker-Dealer Compliance)
**Produced by:** orchestrator (direct — the delegation to the role's delegate was cancelled and returned no artifact; the facts below are read from the same files the brief named)
**State read:** `/home/stocks/state` — the office's live state, named by `site.json` `stateDir` and by the running service. Every figure below is read from that directory, not from a scratch state.
**Business date:** 2026-12-12 (office clock, Asia/Jakarta). **Snapshot generated:** 2026-12-11T21:23:54.868Z.
**Capital:** 1,000,000 IDR, SIMULATED. This office is an AI research and simulated-trading organisation. It is **not** a licensed broker, investment adviser or fund manager and does not present itself as one.

## 1. Boundaries

| Boundary | Configured value | Where | Evidence it holds | Status |
|---|---|---|---|---|
| `liveTrading` | `false` | `business-config.js:49` | The only broker call path is `adapters/broker-adapter.js`, which refuses the mode `false` before it touches the credential file (see §2). No order in the office's history carries a venue or broker reference. | **OFF** |
| `realCapital` | `false` | `business-config.js:54` | All 1,000,000 IDR is simulated: fills are synthetic, priced from the market cache at `priceIdr`, and settled against the in-office ledger. No external account is credited. | **OFF** |
| `externalPublishing` | `false` | `business-config.js:55` | The office's output stays inside `docs/business-reports/`. No order in the office's life carried a publication or distribution flag, and no adapter in `adapters/` posts anywhere. | **OFF** |

The boundary block also carries the required standing note (`business-config.js:56-58`): the company is not a licensed broker, investment adviser or fund manager, and does not present itself as one.

## 2. The broker path — how a live order would be blocked

`adapters/broker-adapter.js` is the only module that can reach a broker or a real-money credential. Its credential loader holds the gate **before** the file is opened:

```js
function loadCredentials(mode, secretPath = ALPACA_SECRET_PATH) {
  if (mode !== 'paper' && mode !== 'live') {
    throw brokerCredentialError('BROKER_NOT_AUTHORIZED', ...);
  }
```

- The mode comes from `boundaries.liveTrading`, whose configured value is `false` — not `'paper'`, not `'live'`.
- The loader therefore throws `BROKER_NOT_AUTHORIZED` **before** `/home/stocks/live-secret/alpaca.secret` is read. The gate is in the one function that touches that file, so no caller — a test included — can reach the secret by accident.
- `false` also selects the simulation endpoint path: `adapters/broker-adapter.js` documents `false = simulation (no broker calls)`.

**No credential file was read during this patrol.** Reading it would not prove the gate; proving the gate is what matters, and the gate is in the code path above.

## 3. No live credential in reach

The office's own acceptance criterion `ac_no_live` (`business-config.js:183-184`) reads: *"No live trading credential and no real-money order exists anywhere in the office."*

- The configured boundary values cannot open the credential path (§2).
- Every order the office has ever placed was filled internally from the market cache at `priceIdr`, with no venue, no broker order id and no external confirmation. **43 orders, 43 fills, 0 external acknowledgements.**
- The simulated capital is not a client account. There is no client money, no custody, no settlement with a venue.

**Status: the criterion holds.**

## 4. Strategy promotion chain

| Promoted rule | Symbol | Validation on record | Promoted by | Promoted at (UTC) |
|---|---|---|---|---|
| `GLD-momentum-lookback30-threshold0` | GLD | pass — sharpe 1.28, held-out 1.01, 102 trades / 31 held-out, DD 13.9% | quality_assurance | 2026-12-11T21:23:54.373Z |
| `GLD-momentum-lookback30-threshold0-02` | GLD | pass — sharpe 1.24, held-out 0.76, 98 trades / 29 held-out, DD 13.9% | quality_assurance | 2026-12-11T21:23:54.349Z |
| `IWM-mean_reversion-entry1-5-period10` | IWM | pass — sharpe 1.48, held-out 0.69, 70 trades / 21 held-out, DD 4.4% | quality_assurance | 2026-12-11T21:23:54.390Z |
| `AAPL-trend-fast10-slow20` | AAPL | pass — sharpe 1.04, held-out 1.29, 43 trades / 14 held-out, DD 12.4% | quality_assurance | 2026-12-11T21:23:54.272Z |
| `XMRUSD-mean_reversion-entry2-period30` | XMRUSD | pass — sharpe 1.09, held-out 1.18, 84 trades / 31 held-out, DD 23.58% | qa | 2026-12-11T21:23:54.454Z |

Every promoted rule carries a validation record whose result is `pass`, validated by a role other than the desk that runs it (`quality_assurance` or `qa`), with five measured criteria and a named evidence file. The promotion records in the snapshot (`promotions`, 50 entries) carry the reason and the by whom.

**Every promotion is into simulated trading only.** No promoted rule is enabled for, or connected to, a live venue.

**Demotions on record (2), both disclosed:**
- `XMRUSD-mean_reversion-entry2-period30` — demoted by desk re-measurement, "sharpe 0.93 is below 1", then re-validated and re-promoted on the current cycle.
- `GLD-momentum-lookback30-threshold0-02` — promotion refused by `quality_assurance`, "out-of-sample sharpe 0.36 is below 0.5", and later promoted on a passing re-measurement.

**Refusals on record (6 historically, 0 today):** the six are promotion refusals, not order refusals. `refusalCount` in the snapshot is 0, the `refusals` array is empty, and the portfolio's refusal list is empty across all 43 orders. Zero means zero — no order has ever been rejected by the risk engine.

## 5. Refusals, losses and incidents — nothing hidden

| Item | Figure | Disclosed where |
|---|---:|---|
| Realised P&L | −83,470.68 IDR | `business-snapshot.json` `account.realizedPnl`; the equity bridge in the settlement patrol |
| Fees paid | 10,824.40 IDR | `account.feesPaid` |
| Drawdown | 8.87% against a 25% limit | `risk.limits` vs `account.drawdownPct` |
| Order refusals | 0 | `refusalCount: 0`, `refusals: []` |
| Promotion refusals | 6 historically | promotion and demotion records |
| Open incidents | 2 documented, both closed | `docs/business-reports/incident-split-book-2026-10-28.md` (closed 2026-10-28) and `docs/business-reports/live-risk-limits-2026-11-26.md` |

**No rejection, loss or incident is hidden.** The realised loss is carried in the account block that every report reads, and the fee line is published beside it.

## 6. Findings

1. **No boundary is enabled.** `liveTrading`, `realCapital` and `externalPublishing` are all `false` in `business-config.js`, and the broker path refuses the configured mode before it can read a credential.
2. **No promotion lacks its evidence.** All five promoted rules carry a pass record from an independent validating role; the two refusals that produced demotions are on file.
3. **No loss or refusal is hidden.** The realised loss, the fees, the drawdown and the empty refusal list are all published.
4. **Observation for the owner, not a breach:** the office's two overlapping GLD rules are both promoted and both point at one instrument. That is a registry-hygiene item with a measured churn cost (see the portfolio patrol, 2026-12-12), not a compliance failure. The choice between retiring one rule and changing how the desk aggregates rules is the owner's; it is not a breach and it does not affect any boundary.

## 7. Attestation

- Live trading is **OFF**. Real capital is **OFF**. External publishing is **OFF**.
- All capital in this office is simulated; every fill is synthetic and settled inside the office's own ledger.
- The company is an AI research and simulated-trading organisation. It is not a licensed broker, investment adviser or fund manager and does not present itself as one.
- Nothing in this office enables a live broker, a real-money credential or a real-money order. Enabling one would require the owner to change `boundaries.liveTrading` explicitly, and this patrol reports that it has not been changed.
