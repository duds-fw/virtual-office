# Standing Portfolio Patrol — 2026-11-25 14:52

**Sources:** `/home/stocks/state/business-snapshot.json` (generatedAt 1795621929868, date 2026-11-25), `/home/stocks/state/business-market.json` (generatedAt 1795621929853, date 2026-11-25).

## Capital / NAV / Exposure Snapshot

| Metric | Value (IDR) | Notes |
|---|---:|---|
| Starting capital | 1,000,000 | `capital.amount` |
| NAV | 933,396.19 | `account.nav` |
| Cash | 933,411.28 | `account.cash` |
| Gross exposure | 281,307.46 | `account.gross` |
| Net exposure | -15.10 | `account.net` |
| Leverage | 0.3014x | `account.leverage` (30.14% gross/NAV) |
| Realized PnL | -63,738.22 | `account.realizedPnl` |
| Fees paid | 6,919.48 | `account.feesPaid` |
| Drawdown | 6.66% | `account.drawdownPct` |
| Open positions | 2 | `account.openPositions` |

## Open Positions

| Symbol | Market | Side | Units | Price (IDR) | Value (IDR) | Unrealized PnL (IDR) |
|---|---|---:|---:|---:|---:|---:|
| AAPL | equities | buy | 0.02179094 | 6,454,342.03 | 140,646.18 | -201.20 |
| GLD | etfs | sell | 0.02370978 | 5,932,628.05 | 140,661.28 | +4,255.09 |

Net unrealized PnL: **+4,053.89 IDR** across both positions.

## Strategy / Risk Posture

- Promoted strategies: `XOM-trend-fast10-slow30` (promoted 2026-11-25 by quality_assurance; OOS Sharpe 0.67, 17 OOS trades, drawdown 22.7%) and `GLD-momentum-lookback30-threshold0` (promoted 2026-11-20; OOS Sharpe 1.30, 25 OOS trades, drawdown 13.9%).
- Risk controls: kill switch off; max position 20%, max gross exposure 100%, max leverage 2x, max drawdown 25%, max daily loss 5%, max open positions 6, max daily trades 20; trades today 0.

## Market Signals

- NVDA is **not tradable**: 31.5% move on 2026-11-23 exceeds stocks 30% limit; 1d -5.86%, 20d -28.71%.
- CL futures **not tradable** (30.7% expected sessions missing); GC has no cached series.
- Broad pressure: SPY -6.61% 20d, QQQ -11.53% 20d, GLD -12.58% 20d, BTCUSDT -25.68% 20d.

## One Risk

**Drawdown with concentrated, strategy-dependent exposure.** NAV is 933,396 IDR (6.66% drawdown) with -63,738 IDR realized PnL and only two open positions accounting for ~30.14% gross leverage. The GLD short is backed by a promoted strategy, but GLD has fallen 12.58% over 20d and showed a -7.67% 5d move; a sharp reversal would directly hit the profitable short while portfolio recovery capacity is limited.

## One Opportunity

**GLD momentum short is working within validated bounds.** The open GLD short carries +4,255.09 IDR unrealized PnL, and `GLD-momentum-lookback30-threshold0` remains promoted with measured OOS Sharpe 1.30, 25 OOS trades, and 13.9% max drawdown on 302 bars. If momentum persists, the existing promoted signal provides a disciplined path to capture further downside while risk limits remain unused (0 trades today, kill switch off).

## One Action

**Review GLD short against fresh market regime before adding exposure.** Confirm the GLD momentum signal and stop/risk assumptions on the next desk cycle, keep gross exposure within current limits, and avoid new entries in non-tradable or degraded-data instruments (NVDA, CL, GC) until their market-data flags clear.
