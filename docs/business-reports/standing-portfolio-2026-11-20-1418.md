# Standing Portfolio Patrol — 2026-11-20 14:18

Generated from the live state files; every figure traces to `state/business-snapshot.json` or `state/business-market.json`. Currency: IDR.

**Timestamp:** snapshot `generatedAt` 1795155430888, market `generatedAt` 1795155430875 (source `date`: 2026-11-20).

## Capital
- NAV: 931,748.83 (`account.nav`)
- Cash: 792,789.66 (`account.cash`)
- Gross: 418,651.63 (`account.gross`)
- Net: 138,959.16 (`account.net`)
- Initial capital: 1,000,000 (`capital.amount`); realized PnL −59,725.28 and fees paid 6,637.67 (`account.realizedPnl`, `account.feesPaid`)

## Current exposure
- Open positions: 3 (`account.openPositions`): AAPL buy 138,959.16, GLD sell 139,846.23, IWM buy 139,846.23 (`positions[].valueIdr` / `side`).
- Gross/NAV = 418,651.63 / 931,748.83 = **44.93%**; `account.leverage` corroborates at 0.4493. Net/NAV ≈ 14.91%.
- AAPL is the only position with unrealised loss (−1,888.22); GLD and IWM show 0 (`positions[].unrealisedPnlIdr`).

## One measurable risk
Drawdown stands at **6.83%** (`account.drawdownPct` 0.06825) — NAV 931,748.83 sits below the 1,000,000 starting capital, reflecting the −59,725.28 realized loss plus 6,637.67 fees. This is a measured value, not a limit change.

## One concrete opportunity
The GLD short (139,846.23 notional) is aligned with GLD's **−9.17% 20-day return** (`business-market.json` GLD `ret20d` −0.09165) and the promoted `GLD-momentum-lookback30-threshold0` strategy (status `promoted`, validation `pass`, held-out Sharpe 0.55 — snapshot `strategies[]`).

## One recommended action
Hold the three open positions and place no new orders this patrol: gross/NAV 44.93% and 3/6 open positions leave ample headroom. Keep monitoring the AAPL long, the sole unrealised loser, against its −1.60% 5-day price move (market `ret5d` −0.01598).

## Hard limits — UNCHANGED
All risk limits are UNCHANGED from source `risk.limits`: maxPositionPct 20%, maxGrossExposurePct 100%, maxLeverage 2, maxDrawdownPct 25%, maxDailyLossPct 5%, maxOpenPositions 6, maxDailyTrades 20, minNotionalIdr 5,000, maxOrderNotionalPct 20%; kill switch `false`, tradesToday 2 (`risk`). No limit is looser than before.
