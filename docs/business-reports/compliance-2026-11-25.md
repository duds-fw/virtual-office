# Compliance and policy check — 2026-11-25

**Sources:** `/home/stocks/state/business-snapshot.json` (generatedAt 1795564929949) and `docs/agency-decisions.md`. Read-only: no state was changed, no order placed.

**Positioning.** This office is an AI research and simulated-trading organisation. It is not a licensed broker, investment adviser or fund manager and does not present itself as one. Nothing here is investment advice or an offer to trade real money. Live trading, real capital and external publishing are off.

## Orders placed today (business date 2026-11-25)
**None.** The desk recorded zero trades today and the newest order in the ledger (`ord_mwu2xtwj001`, GLD sell) was created 2026-11-24. No order was placed during this check.

## Full ledger risk approval (28 orders)
All 28 orders carry `riskApproval` with a `checkedAt` and a `measured` block. Only 2 approvals carry `backingStrategy.promotedAt`: `ord_mwu2xtwj001` (GLD, promotedAt 1795154863611) and `ord_mwn41qbt001` (IWM, promotedAt 1795066165915). The other 26 approvals have no promoted-strategy evidence in the approval object.

- Reduce-only exits (`riskApproval.measured.reduceOnly === true`): **11**; 10 of them lack promoted backing.
- Risk-opening orders (`reduceOnly` false or null): **17**; **16 lack promoted backing**. These are listed below because the rule says there must be none.

## Risk-opening orders without promoted strategy evidence (16)
| Order | Symbol | Recorded reason |
|---|---|---|
| ord_mwokutsg007 | IWM | IWM-mean_reversion-entry1-5-period10: target weight 1.0 |
| ord_mwokutrj005 | GLD | GLD-momentum-lookback30-threshold0: target weight -1.00 |
| ord_mwlnh9en003 | IWM | IWM-mean_reversion-entry1-5-period10: target weight 1.0 |
| ord_mwg5m68m001 | XOM | XOM-trend-fast30-slow40: target weight 1.00 |
| ord_mwd8hwod005 | AAPL | AAPL-trend-fast10-slow20: target weight 1.00 |
| ord_mw9t6cic001 | AAPL | AAPL-trend-fast10-slow20: target weight 1.00 |
| ord_mw4fm4yh011 | IWM | IWM-mean_reversion-entry1-5-period10: target weight 1.0 |
| ord_mw4fm4wv009 | NVDA | NVDA-mean_reversion-entry1-period20: target weight 1.00 |
| ord_mw2yqwl6007 | GLD | GLD-momentum-lookback30-threshold0: target weight -1.00 |
| ord_mw2yqwjq003 | XLE | XLE-trend-fast10-slow20: target weight 1.00 |
| ord_mw1i3kdg001 | XOM | XOM-trend-fast10-slow30: target weight 1.00 |
| ord_mw0ehexn003 | GLD | GLD-momentum-lookback30-threshold0: target weight -1.00 |
| ord_mvy7m2pa007 | NVDA | NVDA-mean_reversion-entry1-period20: target weight 1.00 |
| ord_mvy7m2nz005 | GLD | GLD-momentum-lookback30-threshold0: target weight -1.00 |
| ord_mvy7m2mj003 | XOM | XOM-trend-fast10-slow30: target weight 1.00 |
| ord_mvy7m2kv001 | XLE | XLE-trend-fast10-slow20: target weight 1.00 |

Most name a promoted rule in the order reason, but the approval object itself does not bind that promotion. That is an evidence gap, reported rather than hidden; it does not mean the deterministic pre-trade check was skipped.

## Orders refused and the refusing rule
One desk refusal: `CL-mean_reversion-entry1-period10` / CL — "data integrity: 30.9% of expected sessions missing" (51 of 114 sessions absent, `tradable: false`). The other six decisions are `skipped`: XOM/IWM/XMRUSD "no entry signal"; GLD/AAPL/GLD "already at target". The refusal is absent from `refusals: []` and `refusalCount: 0`.

## Hard limits observed
NAV 928,144.25 IDR; cash 933,411.28; gross 282,488.57 (30.44% of NAV, cap 100%); leverage 0.3044 (cap 2); drawdown 7.19% (cap 25%); 2 open positions (cap 6); 0 trades today (cap 20); largest position GLD 15.50% of NAV (cap 20%); order-notional cap 20%; kill switch off. All limits hold.

## Other gaps
- Four strategies carry `validation.result: "pass"` with nested `validation.refused` and `demotedAt`, while `demotions: []` and `refusalCount: 0` stay empty: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`.
- CL is promoted although its feed fails integrity and the desk refused it; NVDA/CL/GC remain non-tradable.
- Fills label an IDR `priceIdr` as `currency: "USD"` — a non-numeric labelling defect.

## Verdict
There were no orders today, the hard limits hold and the desk's refusal was recorded in `decisions`. Promotion evidence, refusal counting and demotion summaries are incomplete and must be repaired; this report does not certify them as clean.

Read-only check: no state changed, no order placed; simulated book only, live trading and real capital off.
