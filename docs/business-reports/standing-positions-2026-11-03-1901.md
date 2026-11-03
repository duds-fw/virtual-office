# Standing Positions — 2026-11-03 19:01

Source: `state/business-snapshot.json` (date 2026-11-03, gen 1793703668064).

## Account
- NAV 981,640.95 IDR; cash 693,162.61; gross 583,150.45; leverage 0.594.
- Drawdown 1.84%; realized PnL -2,374.02; fees 1,799.42; trades today 2.
- Open positions: 4 (max 6); no kill switch; limits intact.

## Positions
| Symbol | Mkt | Side | Units | Value IDR | Unrl PnL IDR | Strategy (promoted) | Action |
| XLE | etfs  | buy  | 0.1180 | 143,970.72 | -6,029.28 | XLE-trend-fast10-slow20 (promoted) | HOLD |
| XOM | equities | buy | 0.0441 | 143,832.73 | -6,167.27 | XOM-trend-fast10-slow30 (promoted) | HOLD (overlay candidate 15/20 pending) |
| NVDA | equities | buy | 0.0404 | 148,010.94 | -1,989.06 | NVDA-mean_reversion-entry1-period20 (promoted) | HOLD |
| GLD | etfs | sell | 0.0225 | 147,336.06 | 0.00 | GLD-momentum-lookback30-threshold0 (promoted) | HOLD |

## Decision
Nothing has changed since the desk cycle: all five strategy decisions are
`skipped` / `already at target`. No position is closed; losses are small
(<= ~4.2% of position value) and each is strategy-aligned with a promoted,
validated strategy. Leverage 0.59 < limit 2.0, gross 0.594 < 1.0, open count
4 < 6. No risk flags.

Optional non-blocking item for next rebalance: XOM exposure is carried by
`XOM-trend-fast10-slow30` while `XOM-trend-fast15-slow20` is now promoted
with higher in-sample Sharpe (2.046 vs 1.519) but lower out-of-sample Sharpe (1.389 vs 1.557).
Consider overlay decision; not acted on this tick.

## Close
None. Maintain current book.