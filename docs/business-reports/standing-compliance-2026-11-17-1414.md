# Standing Compliance Patrol — 2026-11-17 14:14

Source: `state/business-snapshot.json` (date 2026-11-17, generatedAt 1794895969789), cross-checked against the strategy registry `state/strategies.json`. Simulation only — no live trading, no real capital, no real-money credentials.

**Refused / rejected orders: none.** All 22 orders in the snapshot have `status: filled`; every one carries a `riskApproval` block and every one has an empty `warnings` list. No risk refusal, no violation block and no rejected or unsettled order appears anywhere in the snapshot.

## Risk-opening orders and the strategy behind them

13 of the 22 orders opened or increased risk (`riskApproval.measured.reduceOnly` false or absent); the other 9 were risk-reducing — orphan exits and sign changes — which are never blocked.

4 of the 13 risk-opening orders carry a backing strategy whose recorded promotion timestamp is *later* than the order:

| Order | Symbol | Side | Order at | Backing strategy | Promotion recorded at |
|---|---|---|---|---|---|
| `ord_mvy7m2kv001` | XLE | buy | 1793560499599 | `XLE-trend-fast10-slow20` | 1793847294308 |
| `ord_mvy7m2mj003` | XOM | buy | 1793560499659 | `XOM-trend-fast10-slow30` | 1793936094454 |
| `ord_mw1i3kdg001` | XOM | buy | 1793759510500 | `XOM-trend-fast10-slow30` | 1793936094454 |
| `ord_mw4fm4yh011` | IWM | buy | 1793936736665 | `IWM-mean_reversion-entry1-5-period10` | 1794895969580 |

Caveat, stated so the finding is not overstated: the desk re-promotes a strategy when it re-measures it, and the re-promotion refreshes the promotion timestamp — `IWM-mean_reversion-entry1-5-period10` already shows a newer timestamp in `state/strategies.json` (1794896569573) than in the snapshot. A timestamp comparison is therefore a record-keeping signal, not proof that an order was placed with no promoted strategy behind it; all four positions were subsequently closed (IWM by `ord_mw5whdjb015`, XLE by `ord_mw5whdin013`, XOM by `ord_mwk6t684001`) and none of them is open.

## Open positions against the promoted set

One open position: **AAPL**, long, 0.02179093985297899 units, IDR 140,364.38 (15.03% of NAV), unrealised IDR -483.00. Its backing strategy `AAPL-trend-fast10-slow20` is at status `promoted` and has never been demoted, so **no open position rests on a non-promoted strategy**. Eight strategies are demoted back to `research`; the three promoted ones are `AAPL-trend-fast10-slow20`, `IWM-mean_reversion-entry1-5-period10` and `JPM-mean_reversion-entry1-5-period10`.

## Limits and boundary state

| Item | Current | Limit | Within limit |
|---|---|---|---|
| Per-instrument position | 15.03% of NAV | 20% | yes |
| Whole-book gross | 15.03% of NAV | 100% | yes |
| Leverage | 0.1503x | 2x | yes |
| Drawdown | 6.62% | 25% | yes |
| Daily loss | 0.00% recorded | 5% | yes |
| Open positions | 1 | 6 | yes |
| Trades today | 1 | 20 | yes |

- Kill switch: **off** (`risk.killSwitch` = false).
- Risk approval is enforced before every order: `risk-engine.js` rejects any order that opens risk without naming a strategy that is currently `promoted`; a risk-reducing order is never blocked. Every order in the snapshot went through that check.
- Live trading, real capital and real-money credentials remain off; the snapshot and registry contain no credential, endpoint or mode that enables them, and the compliance policy recorded against the strategy set is `paper_only`.
