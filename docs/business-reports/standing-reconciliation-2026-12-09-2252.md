# Standing Reconciliation — 2026-12-09 22:52

Source: `/home/stocks/state/business-snapshot.json` (generated 2026-12-09, generatedAt 1796827938609).

## Cash
- Cash: IDR 912,303.23
- Capital base: IDR 1,000,000
- Realized PnL: IDR -80,532.42
- Fees paid (aggregate): IDR 9,712.17
- Drawdown: 8.93% (limit 25%)

## Positions (2 open)
| Symbol | Market | Side | Units | Avg price (IDR) | Mark (IDR) | Value (IDR) | Unrealised PnL (IDR) |
|---|---|---|---|---|---|---|---|
| GLD | etfs | sell (short) | 0.0217993 | 6,385,572.37 | 6,340,134.78 | 138,210.20 | +990.51 |
| AAPL | equities | buy (long) | 0.0209789 | 6,513,811.90 | 6,513,811.90 | 136,652.88 | 0.00 |

- Gross exposure: IDR 274,863.08
- Net exposure: IDR -1,557.31
- Committed notional: IDR 275,853.58
- Leverage: 0.303x (limit 2.0x)

## Orders / fills
- Orders: 35, all status `filled`.
- Fills: 35, one per order (id parity `ord_*` → `fil_*`).
- Latest fill: AAPL buy 0.02098 @ 6,513,811.9 (ord_mxfxk0h9001, 1796808780909).
- Most recent activity also includes orphan exits (XMRUSD, IWM, XOM, NVDA, GLD, XLE) and sign-change reversals; XMRUSD now re-promoted.
- Trades today: 1. Kill switch: off.

## NAV check
- NAV (reported): IDR 910,745.92
- Recomputed: cash + long value − short value = 912,303.23 + 136,652.88 − 138,210.20 = 910,745.92
- Match: exact (within rounding). ✓
- Open positions count (2) matches positions array length. ✓

## Fees
- Fees paid (aggregate, all history): IDR 9,712.17
- No per-fill fee breakdown in snapshot; fees are tracked only as an account-level aggregate.

## Reconciliation verdict
**PASS.** Cash, positions, orders and fills reconcile: NAV recomputes exactly from cash plus signed position values; every order has a matching fill; open position count matches; no refusals recorded (refusalCount 0).

## Caveats
- Fee attribution is aggregate only; per-trade cost basis cannot be reconciled from this snapshot.
- GLD short carries +990.51 unrealised gain; AAPL long is flat (mark = avg), so all open PnL sits in the short leg.
- Realized PnL is negative (-80,532.42) despite positive strategy backtests; live desk PnL lags simulated results.
- Promoted strategies currently active: GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20, IWM-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30. XMRUSD was demoted then re-promoted (sharpe 0.93 < 1 on remeasurement) — monitor.
- Snapshot is a point-in-time patrol artifact; no intraday fills beyond the 35 recorded.