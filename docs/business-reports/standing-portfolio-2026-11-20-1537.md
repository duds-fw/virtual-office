# Standing Portfolio Patrol — 2026-11-20 15:37 UTC+8

**Verdict: CLEAR.** No discrepancies. All positions and orders sit within the unchanged hard limits, and every baseline metric is identical to the 15:27 snapshot except the generation timestamp.

- generatedAt (snapshot): `1795160230937` → 2026-11-20 07:37:10.937 UTC (15:37:10 UTC+8)
- generatedAt (market): `1795160230899` → 2026-11-20 07:37:10.899 UTC (15:37:10 UTC+8)

## Account snapshot — source `business-snapshot.json` → `account`

| Metric | Value |
|---|---|
| NAV | 931,748.83 IDR |
| Cash | 792,789.66 IDR |
| Gross | 418,651.63 IDR |
| Net | 138,959.16 IDR |
| Leverage | 0.4493 |
| Drawdown | 6.83% |
| Realized P&L | −59,725.28 IDR |
| Fees paid | 6,637.67 IDR |
| Open positions | 3 |

## Open positions — source `positions`

| Symbol | Side | valueIdr | % of NAV | unrealisedPnlIdr |
|---|---|---|---|---|
| AAPL | buy | 138,959.16 | 14.91% | −1,888.22 |
| GLD | sell | 139,846.23 | 15.01% | 0 |
| IWM | buy | 139,846.23 | 15.01% | 0 |

% of NAV = `valueIdr` / `account.nav`. GLD/IWM ≈ 15.01%, AAPL ≈ 14.91% — none near the 20% position cap. Unrealised field is the British-spelling `unrealisedPnlIdr`.

## Promoted strategies — source `strategies` (status `promoted`)

- `XOM-trend-fast10-slow30` — promotedAt `1795160230522` (15:37:10 UTC+8)
- `GLD-momentum-lookback30-threshold0` — promotedAt `1795154863611` (14:07:43 UTC+8)
- `IWM-mean_reversion-entry1-5-period10` — promotedAt `1795160230514` (15:37:10 UTC+8)
- `AAPL-trend-fast10-slow20` — promotedAt `1795160230508` (15:37:10 UTC+8)

## Delta vs 15:27 baseline

NAV, cash, gross, leverage, drawdown, realized P&L, fees, tradesToday (2), kill switch (off), 3 positions, and 26 orders / 26 fills are all unchanged. **Only the timestamp advanced** (15:27 → 15:37, +10 min). All 26 orders are `filled` with 26 matching fills; 0 unsettled/open orders.

## Risk check

- Max single order: 152,374.02 / 931,748.83 = **16.35%** — order `ord_mw0eheuq001` (`order.notionalIdr` / current `account.nav`). No `orderPctOfNav` field exists; there is no account-level `dailyChangePct` field.

## Hard limits — UNCHANGED

maxPositionPct 20% · maxGrossExposurePct 100% · maxLeverage 2.0x · maxDrawdownPct 25% · maxDailyLossPct 5% · maxOpenPositions 6 · maxDailyTrades 20 · minNotionalIdr 5,000 · maxOrderNotionalPct 20% · killSwitchFile `risk-kill-switch`. Kill switch is off. No limit was loosened.
