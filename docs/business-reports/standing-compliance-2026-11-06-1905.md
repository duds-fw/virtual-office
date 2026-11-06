# Standing Compliance Report — 2026-11-06 19:05

## Account / risk limits — COMPLIANT
- NAV 935,051 IDR; gross exposure 701,117 IDR (75.0% of NAV, limit 100%).
- Leverage 0.75 (limit 2.0). Drawdown 6.49% (limit 25%). Open positions 5/6.
- Trades today 2/20. Kill switch off. Realised loss -6,732 IDR (-0.67% of capital, within 5% daily cap).
- Per-order checks: all filled orders ≥ min notional 5,000 IDR and ≤ 20% of NAV; position weights ≤ ~15.5% vs 20% cap.

## Live orders — all filled, no refused live orders
- Recent fills NVDA top-up and IWM entry inside policy.

## Strategy decisions (desk sweep) — refusals worth noting
- JPM-mean_reversion (JPM) skipped — below notional floor (not tradable at current sizing).
- XLE/XOM/GLD/NVDA/IWM intents skipped — already at target (expected, no action).

## Promoted-strategy compliance — VIOLATIONS FLAGGED
Promoted but out-of-sample Sharpe sits below the office 0.5 floor:
- XLE-trend-fast10-slow20: OOS Sharpe -0.11 (note "below 0.5"), yet validation notes claim OOS 2.26 — internal inconsistency not verifiable as stated.
- XOM-trend-fast10-slow30: OOS Sharpe 0.18 (< 0.5) with negative OOS return (-9.6%).
- XOM-trend-fast15-slow20: OOS Sharpe 0.32 (< 0.5).
- XOM-trend-fast10-slow40: OOS Sharpe 0.34 (< 0.5).

## Standing conclusion
Risk/exposure limits compliant. Promoted-strategy compliance incomplete: four promoted trend strategies remain below the OOS Sharpe floor; XLE validation evidence conflicts with its measured metrics and needs reconciliation before standing acceptance.
