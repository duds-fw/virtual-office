# Standing Portfolio Patrol — 2026-11-20

`generatedAt` 1795159030923 (2026-11-20 07:17:10 UTC). Sources: `state/business-snapshot.json` (snap generatedAt 1795159030923) and `state/business-market.json` (generatedAt 1795159030896). Figures are current source values.

## Capital & account
| Metric | Value |
|---|---|
| Initial capital | 1,000,000 IDR |
| NAV | 931,748.83 IDR |
| Cash | 792,789.66 IDR |
| Gross | 418,651.63 IDR (44.93% NAV) |
| Net | 138,959.16 IDR (14.91% NAV) |
| Leverage | 0.4493 |
| Drawdown | 6.83% |
| Realized P&L | -59,725.28 IDR |
| Fees | 6,637.67 IDR |
| Open positions | 3 |
| tradesToday | 2 |
| Kill switch | OFF |

Hard limits UNCHANGED: position 20%, gross 100%, leverage 2.0, drawdown 25%, daily loss 5%, open positions 6, daily trades 20, min notional 5,000 IDR, order notional 20% NAV. None breached; none loosened.

## Exposure (% of NAV)
| Position | Side | Value IDR | % NAV |
|---|---|---|---|
| AAPL | buy | 138,959.16 | 14.91% |
| GLD | sell | 139,846.23 | 15.01% |
| IWM | buy | 139,846.23 | 15.01% |

= valueIdr / account.nav. Largest order `ord_mw0eheuq001`: 152,374.02 / 931,748.83 = 16.35% (max order.notionalIdr / nav; no orderPctOfNav field on orders).

## Unrealised P&L
AAPL -1,888.22 IDR; GLD 0; IWM 0 → total -1,888.22 IDR.

## Risk / opportunity
Risk-off: SPY -1.96%, QQQ -2.19%, COMP -2.25% (1d, market file). IWM long (15.01% NAV) faces ret1d -2.18% / ret20d -4.50%; AAPL long is -1,888.22 unrealised on ret1d -0.92% — the live downside.

Short GLD (15.01% NAV) matches GLD ret20d -9.17% and the promoted `GLD-momentum-lookback30-threshold0` (status promoted, promotedAt 1795154863611, validation pass). `XOM-trend-fast10-slow30` is also promoted in the registry with no open position; XOM ret20d -10.83%.

Verdict: leverage 0.45 and drawdown 6.83% leave headroom; short gold follows a promoted signal, but the IWM/AAPL longs into a broad selloff are the risk to watch.
