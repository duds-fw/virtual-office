# Standing Compliance — 2026-11-09 17:35

**Account:** NAV 942,086.59 IDR | cash 803,751.66 | leverage 0.452x (limit 2x) | drawdown 5.79% (limit 25%) | open positions 3 (limit 6) | kill switch off. All within limits.

## Orders
All 13 historical orders filled; no rejects on record. Last two (IWM sell, XLE sell) reduce-only, zero warnings.

## Refusals / skipped decisions (desk, this run)
- XLE-trend-fast10-slow20 (XLE) — skipped, below notional floor
- JPM-mean_reversion-entry1-period30 (JPM) — skipped, below notional floor
- IWM-mean_reversion-entry1-5-period10 (IWM) — skipped, below notional floor
- 5 promoted strategies skipped as already at target: XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40.

## Worth noting
- 3 promoted trend strategies carry OOS Sharpe below the 0.5 floor in their notes (XLE 10/20: -0.08; XOM 10/30: -0.11; XOM 15/20: 0.46; XOM 10/40: 0.07) yet show validation=pass — flag for review, no action taken.
- GLD short position (sell, 0.0213 units, value 143,651.80 IDR) currently +218.57 IDR unrealised; XOM and NVDA longs underwater (-17,840 / -13,326 IDR).
- tradesToday = 0; daily loss 0% vs 5% cap.

No limit breach. Report filed.
