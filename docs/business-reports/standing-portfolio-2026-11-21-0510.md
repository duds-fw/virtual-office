# Standing Portfolio Patrol — 2026-11-21 05:10

Source: `business-snapshot.json` date 2026-11-21, generatedAt 1795208830818; `business-market.json` date 2026-11-21, generatedAt 1795208830799. All money figures IDR.

## 1. Capital
Derived from the snapshot `account` block (starting capital 1,000,000):
- NAV 931,748.83; cash 792,789.66; gross 418,651.63; net 138,959.16.
- Realised PnL −59,725.28 (≈ −5.97% of starting capital); fees paid 6,637.67.
- Unrealised PnL on open positions: AAPL −1,888.22; GLD and IWM 0.

## 2. Exposure
Three open positions:

| Symbol | Side | Notional (IDR) | % NAV |
|---|---|---|---|
| AAPL | buy | 138,959.16 | 14.91% |
| GLD | sell | 139,846.23 | 15.01% |
| IWM | buy | 139,846.23 | 15.01% |

Hard limits from `risk.limits`: position ≤20% of NAV, gross ≤100%, leverage ≤2.0, drawdown ≤25%, 6 open positions, daily loss ≤5%, 20 trades/day, min notional 5,000, order ≤20% of NAV. Measured: largest position 15.01%, gross 44.93%, leverage 0.4493 (44.93%), drawdown 6.83%, 3 positions, 0 trades today. All within limits; kill switch off.

## 3. Risk
Watch measured drawdown: 6.83% against the 25% ceiling. It leaves room, but realised losses already total −59,725.28, and the book pairs two longs (AAPL, IWM) with a GLD short, each about 15% of NAV. AAPL is the only open position in unrealised loss (−1,888.22). Adding a fourth ~15% position would push gross toward 60% of NAV — still under the 100% gross limit, but well above today's 44.93% profile.

## 4. Opportunity
`XOM-trend-fast10-slow30` is promoted with a validation pass (299-bar re-measure): Sharpe 1.16, held-out 0.55, 35 trades, drawdown 22.7%. `GLD-momentum-lookback30-threshold0` is promoted and paper-only cleared: Sharpe 1.39, held-out 0.55, drawdown 13.9%. Both are simulation candidates only; this is not a recommendation to trade real capital.

## 5. Action
Patrol only this tick. The snapshot records only filled historical orders (newest IWM buy filled before this tick); `tradesToday` is 0 and no new or pending order appears, so the office places no order.

Boundaries: live trading OFF; real capital OFF; external publishing OFF. Simulated/paper trading only. Not a licensed broker, adviser or fund manager.
