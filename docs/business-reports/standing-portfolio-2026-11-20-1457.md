# Standing Portfolio Patrol — 2026-11-20 14:57

generatedAt 1795157830961 (2026-11-20T06:57:10.961Z, 14:57 +08). Sole sources: `state/business-snapshot.json` (`.account/.risk/.capital/.positions/.orders/.strategies[]`) and `state/business-market.json` (`.instruments[]`), both dated 2026-11-20.

## 1. Capital & account
NAV 931,748.83 IDR · Cash 792,789.66 · Gross 418,651.63 (44.93% NAV) · Net 138,959.16 (14.91% NAV) · Leverage 0.4493 · Drawdown 6.83% · Realized P&L -59,725.28 · Fees 6,637.67 · tradesToday 2 · killSwitch OFF (false). Initial capital 1,000,000 IDR.

**Hard limits UNCHANGED** (`.risk.limits`): position 20%, gross 100%, leverage 2.0, drawdown 25%, daily loss 5%, open positions 6, daily trades 20, min notional 5,000 IDR, order notional 20%, kill-switch file `risk-kill-switch`. Every current reading sits inside these; none relaxed.

## 2. Exposure (% of NAV)
| Symbol | Side | Value IDR | % NAV |
|---|---|---|---|
| AAPL | buy | 138,959.16 | 14.91% |
| GLD | sell | 139,846.23 | 15.01% |
| IWM | buy | 139,846.23 | 15.01% |
| Gross | — | 418,651.63 | 44.93% |

3 open positions. Largest single order: `ord_mw0eheuq001` (GLD buy), notional 152,374.02 IDR = 16.35% of NAV (max order.notionalIdr / account.nav), under the 20% cap.

## 3. Unrealised P&L
AAPL -1,888.22 IDR; GLD 0; IWM 0; **total -1,888.22 IDR** (`.positions[]`).

## 4. Risk / opportunity
All three positions are backed by promoted strategies: `AAPL-trend-fast10-slow20`, `GLD-momentum-lookback30-threshold0`, `IWM-mean_reversion-entry1-5-period10`. GLD **is promoted** (promotedAt 1795154863611), so its short is signal-driven, not an orphan. Market returns (`.instruments[]`, 1d/5d/20d): AAPL -0.92%/-1.60%/+0.28%, IWM -2.18%/-5.11%/-4.50%, GLD -1.76%/-5.55%/-9.17%. GLD's negative 20d return supports the short; its 10.27% historical max move is rebound risk. Leverage 44.93% and drawdown 6.83% leave headroom to the 200%/25% caps; the drag is -59.7k realized P&L plus 6.6k fees.
