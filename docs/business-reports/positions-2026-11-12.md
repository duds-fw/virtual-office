# Position Review Report — 2026-11-12

## Open Positions

| Symbol | Market | Side | Units | Price (IDR) | Value (IDR) | Unrealised PnL (IDR) | Promoted Strategy |
|--------|--------|------|-------|-------------|-------------|----------------------|-------------------|
| NVDA   | equities | buy | 0.042757690342175206 | 3 069 575.75 | 131 247.97 | −26 521.78 | **NVDA-mean_reversion-entry1-period20** (demoted) |
| GLD    | etfs | sell | 0.021305066894913596 | 6 713 118.00 | 143 023.43 | +846.94 | **GLD-momentum-lookback30-threshold0** (demoted) |
| AAPL   | equities | buy | 0.022803830513232964 | 6 334 169.25 | 144 443.32 | +3 130.33 | **AAPL-trend-fast10-slow20** (promoted) |

### Strategy details for positions with a currently promoted strategy

**AAPL-trend-fast10-slow20**
- Status: **promoted** (since 2026-11-10 by out-of-sample-validation)
- Type: trend
- Sharpe (in-sample): 1.12
- Sharpe (out-of-sample): **1.54** (≥ 0.5 floor ✅)
- Trades: 40 (in-sample 23, OOS 11)
- Max drawdown: 12.4% (≤ 25% ceiling ✅)
- Hit rate: 75%
- **Qualifies for trading:** YES — all five promotion criteria met.

### Findings — positions WITHOUT a promoted strategy behind them

1. **NVDA** (equities, buy): The underlying strategy *NVDA-mean_reversion-entry1-period20* was promoted on 2026-11-10 but **demoted by desk-remeasurement** the same day. Notes: "sharpe 0.57 is below 1; out-of-sample sharpe -0.63 is below 0.5". The risk engine refuses to open a position behind a demoted strategy, so this position should not exist in a compliant state.

2. **GLD** (etfs, sell): The underlying strategy *GLD-momentum-lookback30-threshold0* was promoted on 2026-11-10 but **demoted by desk-remeasurement** the same day. Notes: "out-of-sample sharpe 0.31 is below 0.5". Same compliance issue — this position is behind a demoted strategy.

### Portfolio Summary

| Metric | Value |
|--------|-------|
| NAV | IDR 930 647.86 |
| Cash | IDR 797 979.998 |
| Gross exposure | IDR 418 714.72 |
| Leverage | 0.45× |
| Drawdown % | 6.94% |
| Open positions | 3 / 6 (limit) |
| Gross exposure % of NAV | 44.99% |
| Fees paid (total) | IDR 3 830.72 |
| Realised PnL | −IDR 42 976.92 |

### Recommendations

- **NVDA position:** The strategy behind it has been demoted. This position should be closed or reassigned to a currently promoted strategy to bring the office into compliance with the risk engine's constraints.
- **GLD position:** Same issue — the strategy has been demoted. Close or reassign.
- **AAPL position:** Currently supported by a promoted strategy (AAPL-trend-fast10-slow20) that passes all five promotion criteria. No action required beyond monitoring.
- Investigate how NVDA and GLD positions were opened while their strategies were already demoted, or whether the demotion occurred after position entry. Either case represents a compliance gap.

---

**This office is not a licensed broker, investment adviser or fund manager and does not present itself as one. Live trading, real capital and external publishing are OFF.**