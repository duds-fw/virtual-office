# Standing Portfolio — 2026-11-26 08:32

Source: state/business-snapshot.json, state/business-market.json (generated 2026-11-26).

## Capital
- Starting capital: 1,000,000 IDR
- NAV: 933,396.19 IDR
- Cash: 933,411.28 IDR
- Gross notional: 281,307.46 IDR
- Net exposure: -15.10 IDR
- Leverage: 0.30x
- Realized PnL: -63,738.22 IDR
- Fees paid: 6,919.48 IDR
- Drawdown: 6.66% (limit 25%)
- Open positions: 2

## Exposure
- AAPL (equities, buy): 0.02179 units @ 6,454,342 IDR = 140,646.18 IDR; unrealized PnL -201.20 IDR
- GLD (etfs, sell): 0.02371 units @ 5,932,628 IDR = 140,661.28 IDR; unrealized PnL +4,255.09 IDR
- Gross = 30.14% of NAV; both positions at 15% of NAV target weight.

## Risk
- Drawdown 6.66% vs 25% limit; kill switch off; trades today 0.
- Market data flag: NVDA marked non-tradable after a 31.5% single-session move on 2026-11-23 (beyond the 30% stocks limit). CL futures also flagged (30.5% missing sessions); GC has no cached series.
- NVDA strategy (NVDA-mean_reversion-entry1-period20) was demoted for failing Sharpe and OOS Sharpe floors.

## Opportunity
- Promoted GLD 30-bar momentum (GLD-momentum-lookback30-threshold0, +0.02 variant): IS Sharpe 1.45, OOS Sharpe 1.30, 96 trades, 13.9% max drawdown — strongest validated edge on the book.
- Promoted AAPL 10/20 trend (Sharpe 1.16, OOS 1.67) and XOM 10/30 trend (Sharpe 1.16, OOS 0.67) also live.

## Action
- No orders today: both open positions are at target weight and promoted strategies report "already at target / no entry signal."
- Keep the book as-is; re-check NVDA data quality before any re-entry; hold GLD short and AAPL long within the 20% position / 100% gross limits.

File: /home/stocks/virtual-office/docs/business-reports/standing-portfolio-2026-11-26-0832.md