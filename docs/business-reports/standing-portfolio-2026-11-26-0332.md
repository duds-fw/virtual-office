# Standing Portfolio — 2026-11-26 03:32

## 1. Capital
NAV **IDR 933,396.19** against IDR 1,000,000 starting capital. Cash **IDR 933,411.28**; gross exposure **IDR 281,307.46**; net **IDR -15.10**; leverage 0.3014. Realised PnL **IDR -63,738.22**, fees paid IDR 6,919.48. Drawdown **6.66%** of the 25% limit. Kill switch off; 0 trades today.

## 2. Exposure
Two open positions, both near the same size:

| Symbol | Side | Value (IDR) | % of NAV | Unrealised (IDR) |
|---|---|---|---|---|
| AAPL | buy | 140,646.18 | 15.07% | -201.20 |
| GLD | sell | 140,661.28 | 15.07% | +4,255.09 |

Per-instrument cap 20% of NAV (4.93 pp of headroom each); gross cap 100% of NAV, used 30.14%; 2 of 6 position slots used.

## 3. Risk
**The loss is realised, not open.** Realised PnL of **IDR -63,738.22** (6.37% of capital) exceeds unrealised **+IDR 4,054** and accounts for the whole 6.66% drawdown. Twenty-six fills generated IDR 6,919.48 of fees, while the live book is flat (net IDR -15.10). Churn, not exposure, is consuming the 25% drawdown budget.

## 4. Opportunity
**IDR 652,089 of gross capacity is idle.** Gross exposure is 30.14% of NAV against the 100% cap, with 4 of 6 slots free. The promoted GLD-momentum-lookback30-threshold0 strategy (held-out Sharpe 1.30, max drawdown 13.87%) already backs the GLD leg and is the strongest validated signal in the book; GLD is tradable (last 325.45, -12.58% over 20 days).

## 5. Action
Raise the GLD short from 15.07% to the 20% per-instrument cap, funded from cash, and open no third instrument until realised PnL turns positive. XLE-trend-fast10-slow20 was refused promotion today (03:32:09) for out-of-sample Sharpe -0.97 and stays in research. NVDA remains untradable (31.5% move on 2026-11-23 exceeds the instrument limit).
