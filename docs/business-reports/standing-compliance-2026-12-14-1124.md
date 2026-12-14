# Standing Compliance Patrol — 2026-12-14 11:24

Source: `state/business-snapshot.json` (date 2026-12-14).

## Risk limits vs. actuals

| Limit | Value | Actual | Status |
|---|---|---|---|
| kill switch | off | off | OK |
| max drawdown | 25% | 9.12% | OK |
| max leverage | 2.0x | 0.76x | OK |
| max gross exposure | 100% of NAV | 75.3% | OK |
| max open positions | 6 | 5 | OK |
| max position size | 20% of NAV | 15.0% (each) | OK |
| max daily trades | 20 | 0 today | OK |
| min notional | IDR 5,000 | all fills > IDR 5,000 | OK |

NAV IDR 908,844.51; cash IDR 1,047,469.32; gross IDR 684,050.38; net P&L -IDR 138,624.81; realized -IDR 83,470.68; fees IDR 11,643.90.

## Orders and refusals

- `refusals[]` empty (`refusalCount` 0); no order was refused by the risk gate.
- Five "orphan exit" fills recorded (XMRUSD, IWM, XOM, GLD, NVDA) where the backing strategy was not promoted; all executed reduce-only with `warnings=[]`.
- Desk decisions for the promoted set: 8 strategies, all skipped (already at target / no entry signal) — no new orders generated this cycle.

## Strategy lifecycle

- Promoted (8): GLD-momentum-lookback30-threshold0, GLD-...-02, IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30, MXNUSD-momentum-lookback30-threshold0, CAT-momentum-lookback40-threshold0, EEM-mean_reversion-entry1-period10.
- Demotions recorded: XMRUSD-mean_reversion-entry2-period30 and GLD-momentum-lookback30-threshold0-02 (failed re-measurement / OOS sharpe below 0.5).

## Verdict

No compliance breach: all risk limits respected, kill switch off, no refused orders. Standing item: two demotions in the recent window and five orphan exits indicate strategy churn; recommend confirming the promoted set still backs every open position (it does as of this snapshot) before next cycle.
