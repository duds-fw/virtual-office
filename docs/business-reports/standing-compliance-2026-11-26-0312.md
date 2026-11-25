# Standing compliance patrol — 2026-11-26 03:12

Sources: `state/business-snapshot.json` (generatedAt 1795636329878 = 2026-11-25 19:52 UTC / 2026-11-26 02:52 WIB); office rules in the snapshot's `risk.limits`.

**Verdict: CLEAR** — kill switch off, 0 trades today, both open positions backed by promoted strategies, every hard limit within bounds; one CL entry refused for data integrity, no order rejected.

| Limit | Current value | Status |
|---|---|---|
| Single instrument ≤ 20% NAV | AAPL 15.07%, GLD 15.07% | within |
| Book (gross) ≤ 100% NAV | 30.14% (IDR 281,307) | within |
| Leverage ≤ 2x | 0.30x | within |
| Drawdown ≤ 25% | 6.66% | within |
| Day loss ≤ 5% | 0 fills today; snapshot reports no day-loss figure | within (no fills) |
| Open positions ≤ 6 | 2 (AAPL, GLD) | within |
| Trades per day ≤ 20 | 0 (`risk.tradesToday` 0) | within |

Capital: NAV IDR 933,396 of IDR 1,000,000 seeded; cash IDR 933,411; realised P&L −IDR 63,738; fees IDR 6,919.

**Positions and backing**
- AAPL long 0.02179 units, IDR 140,646 (15.07% NAV) — backed by `AAPL-trend-fast10-slow20`, promoted, validation pass.
- GLD short 0.02371 units, IDR 140,661 (15.07% NAV) — backed by `GLD-momentum-lookback30-threshold0`, promoted, validation pass.

**Orders and refusals**
- No rejected orders: all 28 recorded orders are `filled`; `refusals` is empty (`refusalCount` 0).
- Refusal worth noting: `CL-mean_reversion-entry1-period10` entry refused — "data integrity: 30.7% of expected sessions missing" (a decision refusal, not an order; no CL position held).
- Last order: GLD sell 0.00086 units, IDR 5,070 notional, filled 2026-11-24 just above the IDR 5,000 minimum; no warnings.
- Watch item: `XOM-trend-fast10-slow30` and `IWM-mean_reversion-entry1-5-period10` still carry status "promoted" while an earlier `demotedAt` is set; neither holds an open position, so no capital is exposed.

All capital is simulated (paper); this patrol placed no order.
