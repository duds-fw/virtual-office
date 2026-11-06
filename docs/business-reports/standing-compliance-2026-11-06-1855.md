# Standing Compliance Report — 2026-11-06 18:55

## Hard risk limits — within bounds
- Kill switch: off
- Leverage 0.75 / 2.00; gross exposure 75.0% / 100%; drawdown 6.49% / 25%; open positions 5 / 6; trades today 2 / 20; largest single position (GLD) 15.46% / 20%

## Refusals / skipped orders
- JPM-mean_reversion-entry1-period30 (JPM): skipped — below the notional floor
- All other desk strategies: skipped — already at target (no breach)

## Orders worth noting
- GLD position is held short (sell) at ~15.5% of NAV; unrealised PnL -$678.73
- NVDA / XLE / XOM each carry open losses of ~$17.5k–$18.8k unrealised; drawdown still within 25% limit
- IWM position shows unrealised PnL 0 vs notional ~$140k — reconcile before next mark

## Promoted-vs-evidence inconsistencies
- Strategies promoted while their own notes cite OOS Sharpe below the 0.5 floor: XLE-trend-fast10-slow20 (measured -0.108), XOM-trend-fast10-slow30 (0.183), XOM-trend-fast15-slow20 (0.318), XOM-trend-fast10-slow40 (0.341)
- XLE-trend-fast10-slow20 validation evidence claims OOS Sharpe 2.257 vs measured -0.108 — record mismatch
- `promotions` array is empty despite 9 strategies in `promoted` status — pipeline log inconsistency

## Conclusion
Within all stated risk limits; flag promotion-evidence mismatches and the empty promotions log to QA before any further promotion cycle.
