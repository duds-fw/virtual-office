# Standing compliance patrol — 2026-11-26 03:22

**Sources:** `/home/stocks/state/business-snapshot.json` (date 2026-11-26, generatedAt 1795636929887).

**Verdict: CLEAR** — no limit breach, no order refusal; both open positions rest on a promoted strategy.

## Hard limits

| Limit | Current | Status |
|---|---|---|
| One instrument ≤ 20% of NAV | 15.07% (AAPL and GLD) | within |
| Book gross ≤ 100% of NAV | 30.14% | within |
| Leverage ≤ 2x | 0.30x | within |
| Drawdown ≤ 25% | 6.66% | within |
| Day loss ≤ 5% | 0 orders, 0 fills today | within |
| Open positions ≤ 6 | 2 | within |
| Trades per day ≤ 20 | 0 | within |
| Kill switch | not set (killSwitch false) | within |

## Activity today
- Orders created 2026-11-26: 0. Fills today: 0. Snapshot `tradesToday` = 0; latest order created 2026-11-24.
- Book: NAV IDR 933,396.19; cash IDR 933,411.28; gross IDR 281,307.46; net IDR −15.10; realised P&L IDR −63,738.22; fees IDR 6,919.48.

## Positions vs promotion status
- AAPL long, IDR 140,646.18 (15.07% of NAV) — strategy `AAPL-trend-fast10-slow20`, status promoted.
- GLD short, IDR 140,661.28 (15.07% of NAV) — strategy `GLD-momentum-lookback30-threshold0`, status promoted.

## Orders and refusals
- No rejected order in the book (`refusals: []`, refusalCount 0); all 28 recorded orders are filled.
- One strategy decision refused before any order: `CL-mean_reversion-entry1-period10` — "data integrity: 30.7% of expected sessions missing".

Simulated (paper) capital only; this patrol placed no order.
