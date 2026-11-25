# Standing Compliance Patrol — 2026-11-26 00:02

**Task:** `task_yfh71v` (owner `bdc`, phase Review)  
**Snapshot:** `/home/stocks/state/business-snapshot.json` (date `2026-11-25`, generatedAt `1795622529860`)

## Book / Trading Mode
- **Simulated book; live trading OFF (confirmed by absence of live-trading indicator in snapshot).** Paper capital `1,000,000 IDR`; orders/fills are desk-recorded with risk approvals.

## Account & Exposure (from snapshot)
| Metric | Value |
|---|---:|
| NAV | 933,396.185 IDR |
| Cash | 933,411.283 IDR |
| Gross | 281,307.455 IDR |
| Net | -15.097 IDR |
| Leverage | 0.3014 |
| Drawdown | 6.6604% |
| Realized PnL | -63,738.225 IDR |
| Fees paid | 6,919.481 IDR |
| Open positions | 2 |

## Positions
| Symbol | Market | Side | Units | Value (IDR) | Unrealised PnL (IDR) |
|---|---|---:|---:|---:|---:|
| AAPL | equities | buy | 0.02179094 | 140,646.179 | -201.201 |
| GLD | etfs | sell | 0.02370978 | 140,661.276 | 4,255.092 |

## Key Order / Refusal Observations
- **Orders reviewed:** 27 orders in snapshot; all `status: filled`, all carry `riskApproval` with measured metrics/warnings (`warnings: []` on sampled approvals).
- **Most recent order:** `ord_mwu2xtwj001` (GLD, etfs, sell, 0.00086178 units, notional 5,070.136 IDR, 2026-11? createdAt 1795487567779) filled; backed by promoted strategy `GLD-momentum-lookback30-threshold0`.
- **Orphan exits observed:** `ord_mwq1q9c9009` (IWM, reduceOnly, reason: orphan exit, strategy not promoted) and `ord_mwk6t684001` (XOM, reduceOnly, orphan exit) — compliance-consistent cleanup.
- **Decision refusal (worth noting):** `CL-mean_reversion-entry1-period10` / `CL` action `refused`, reason `"data integrity: 30.7% of expected sessions missing"`. This is the only refused decision in `decisions`.
- **Strategy validation refusals recorded:** several strategies carry `validation.refused` failures on remeasurement (e.g., XLE-trend-fast10-slow20 OOS Sharpe -0.97<0.5; XOM-trend-fast15-slow20 OOS Sharpe -0.24<0.5; XOM-trend-fast10-slow40 OOS Sharpe 0.40<0.5 and 24 trades<30; JPM-mean_reversion-entry1-5-period10 Sharpe 0.55<1). These are recorded as validation/demotion controls, not live-order breaches.

## Risk / Limit Concerns
- **Kill switch:** `false`. **Trades today:** `0`.
- **Limits:** maxPositionPct 0.2, maxGrossExposurePct 1, maxLeverage 2, maxDrawdownPct 0.25, maxDailyLossPct 0.05, maxOpenPositions 6, maxDailyTrades 20, minNotionalIdr 5,000, maxOrderNotionalPct 0.2.
- **Current exposure within limits:** leverage 0.3014 < 2; drawdown 6.6604% < 25%; open positions 2 < 6; both positions ~15.07%/15.07% of NAV equivalent by value, below 20% position cap.
- **Concern:** CL data-integrity refusal indicates upstream data quality gap (30.7% missing sessions); trading correctly blocked, but data feed/completeness should be remediated before reconsidering CL strategies. No other rule/limit breach observed.

**Status:** CLEAR, with one data-integrity refusal noted and no live-trading indicators.