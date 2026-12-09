# Standing Portfolio Patrol

**Date:** 2026-12-09 18:30 UTC
**Sources:** `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json`

## Capital

- NAV: **910,746 IDR** | Cash: 912,303 IDR | Gross: 274,863 IDR (30.2% of NAV, limit 100%)
- Realised P&L: -80,532 IDR | Fees paid: 9,712 IDR | Net (account): -1,557 IDR
- Drawdown: **8.93%** (limit 25%) | Leverage: 0.30x (limit 2x) | Kill switch: OFF | Trades today: 0/20

## Exposure (2/6 positions)

| Symbol | Side | Value (IDR) | Unrealised P&L (IDR) | Market read |
|---|---|---:|---:|---|
| GLD | short | 138,210 | +991 | 344.61, 1d -0.51%, 5d +4.23%, 20d -9.20% |
| AAPL | long | 136,653 | 0 | 354.05, 1d +1.31%, 5d +0.81%, 20d +0.96% |

## One risk
Concentration/book drift: only 2 names carry all gross exposure while NAV shows a small cash-vs-NAV mismatch (-2,548 IDR, ~0.28%) flagged in reconciliation; also XMRUSD is volatile (+9.46% 1d, -31.3% 20d) — any promoted XMR exposure would raise tail risk given its 23.6% backtest max DD near the 25% hard limit.

## One opportunity
IWM mean-reversion (entry 1.5 / period 10) is the strongest passing candidate (Sharpe 1.50, OOS 0.74, max DD 4.4%, 70 trades) and IWM is down modestly (-0.35% 1d, -4.25% 20d), consistent with mean-reversion entry context — but no promoted signal to trade now.

## One action
**Hold; no new risk.** Keep GLD short / AAPL long (both within limits). Do not open new exposure until a promoted strategy emits a fresh, risk-approved signal; resolve the NAV/cash reconciliation mismatch before sizing up.
