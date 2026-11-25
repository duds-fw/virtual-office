# Standing Portfolio Patrol — 2026-11-26 02:22

## Capital
- Base capital: 1,000,000 IDR
- NAV: 933,396.19 IDR (cash 933,411.28)
- Realized PnL: -63,738.22 IDR; fees paid 6,919.48 IDR
- Drawdown: 6.66% vs 25% limit; kill switch off
- Open positions: 2 (AAPL long, GLD short)

## Exposure
- Gross: 281,307.46 IDR; net -15.10 IDR
- Leverage: 0.30x vs 2.0x limit; gross exposure 28.1% of NAV
- Two positions at ~15% of NAV each (AAPL 140,646; GLD 140,661 IDR)
- No trades executed today; all promoted strategies skipped or at target

## Risk
NVDA and CL are currently non-tradable (NVDA: 31.5% single-session move beyond the stocks limit; CL: 30.7% of expected sessions missing). CL-mean_reversion was refused on data integrity grounds, and the NVDA mean-reversion candidate failed promotion (in-sample Sharpe 0.57, out-of-sample Sharpe -0.63). Any desk action on these symbols should remain blocked until data is repaired and re-validated; do not chase the NVDA move or size into CL.

## Opportunity
GLD-momentum-lookback30-threshold0 is promoted with the strongest combined record among active strategies: in-sample Sharpe 1.45, out-of-sample Sharpe 1.30, 96 trades (25 held-out), 13.9% max drawdown. GLD sits at target weight short; the momentum signal and the current 20-day GLD decline (-12.6%) are aligned, suggesting the short position can continue to carry trend returns without new entry friction.

## Action
Hold current AAPL long and GLD short positions; take no new entries. Prioritize data repair and re-validation for NVDA and CL before any strategy promotion or trading on those symbols. Re-check GLD momentum at next signal; if target weight flips, exit the short promptly to avoid whipsaw. Monitor drawdown; escalate only if it approaches 15%.