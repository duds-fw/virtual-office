# Weekly Execution Review — 2026-11-24

**Source:** `/home/stocks/state/business-snapshot.json` (generated 2026-11-23)  
**Desk output:** `business-desk.js run` — 2026-11-24

## Trades Placed This Week

**0 orders placed.** The desk placed no new orders during this tick cycle.

## Orders Refused

**1 order refused** by the risk engine:

| Order ID | Symbol | Side | Notional IDR | % of NAV | Reason |
|----------|--------|------|-------------|----------|--------|
| ord_mwq1q9c9009 | IWM | sell | 135,833.29 | 14.60% | orphan exit: strategy "IWM-mean_reversion-entry1-5-period10" is not promoted |

The refused order had no promoted strategy behind it, so the risk engine rejected it per AC2 (only a promoted strategy may open risk).

## Promoted Strategies on Book

Current promoted strategies and their positions:

| Strategy | Symbol | Market | Side | Units | Value IDR | % of NAV | Unrealised PnL IDR |
|----------|--------|--------|------|-------|-----------|----------|-------------------|
| XOM-trend-fast30-slow40 | XOM | equities | sell | 0.04523739 | 137,832.88 | 14.82% | — |
| GLD-momentum-lookback30-threshold0 | GLD | etfs | sell | 0.02284800 | 134,724.92 | 14.49% | +5,121.31 |
| AAPL-trend-fast10-slow20 | AAPL | equities | buy | 0.02179094 | 136,327.90 | 14.66% | -4,519.48 |
| CL-mean_reversion-entry1-period10 | CL | futures | — | — | — | — | — |
| XMRUSD-mean_reversion-entry2-period30 | XMRUSD | xmr | — | — | — | — | — |

*Note: Only AAPL and GLD have active open positions. Other promoted strategies are in the registry but not currently driving positions.*

## Decisions (Desk Verdicts)

The desk evaluated 40 candidate strategies; 6 cleared the promotion criteria:

| Strategy | Symbol | Action | Reason |
|----------|--------|--------|--------|
| XOM-trend-fast10-slow30 | XOM | skipped | no entry signal |
| GLD-momentum-lookback30-threshold0 | GLD | skipped | already at target |
| AAPL-trend-fast10-slow20 | AAPL | skipped | already at target |
| CL-mean_reversion-entry1-period10 | CL | refused | data integrity: 30.2% of expected sessions missing |
| XMRUSD-mean_reversion-entry2-period30 | XMRUSD | skipped | no entry signal |

5 decisions were refused by the validation engine (see business-desk output):
- IWM-mean_reversion-entry1-5-period10: out-of-sample sharpe -0.01 below 0.5
- JPM-mean_reversion-entry1-5-period10: sharpe 0.41 below 1; OOS sharpe 0.09 below 0.5
- XLE-trend-fast10-slow20: OOS sharpe -0.75 below 0.5
- XOM-trend-fast10-slow40: OOS sharpe 0.32 below 0.5; 24 trades below 30
- XOM-trend-fast15-slow20: OOS sharpe -0.10 below 0.5

## Week Ahead

- **Monitor** the 5 refused strategies for potential re-submission after re-measurement or data fixes.
- **Watch** CL-mean_reversion-entry1-period10: the data integrity issue (30.2% missing sessions) must be resolved before re-promotion.
- **Track** XMRUSD-mean_revolution-entry2-period30 drawdown at 23.6% of NAV — approaching the 25% hard limit.
- **Continue** standing patrols: risk, positions, market data, and compliance.
- **No new orders** will be placed until a promoted strategy with a valid entry signal becomes available.

## Risk State Summary

- NAV: 929,954.26 IDR
- Gross exposure: 271,052.81 IDR (29.15% of NAV)
- Leverage: 0.29× (limit 2×) ✅
- Drawdown: 7.00% (limit 25%) ✅
- Trades today: 0 / 20 ✅
- Open positions: 2 / 6 ✅
- All hard limits CLEAR ✅

---
*Report auto-generated from business-desk.js output and business-snapshot.json data.*