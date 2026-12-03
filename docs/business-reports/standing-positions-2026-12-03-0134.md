# Standing execution-book patrol — 2026-12-03 01:34

Source: `/home/stocks/state/business-snapshot.json` (`date` 2026-12-03, `generatedAt` 1796236444129 = 2026-12-02T18:34:04Z = 2026-12-03 01:34 WIB). NAV 937,622.2756305307, cash 941,040.4630556132, gross 284,442.8462764701, leverage 0.30477491278572777, drawdown 6.24%, open positions 2, trades today 0, kill switch false. IDR, simulated capital only: no live broker, no real order.

## Open positions (2 open of `risk.limits.maxOpenPositions` 6; 4 slots free)
| Symbol | Side | Units | Entry (`avgPriceIdr`) | Mark (`priceIdr`) | Notional (`valueIdr`) | Unrealised P&L | % of NAV |
|---|---|---|---|---|---|---|---|
| AAPL | buy | 0.02179093985297899 | 6,463,575.25 | 6,448,199.59 | 140,512.32942569378 | -335.0500822598582 | 14.99% |
| GLD | sell | 0.023709775007278763 | 6,112,093.755795173 | 6,070,513.82 | 143,930.51685077633 | +985.8509225206495 | 15.35% |

AAPL's mark is 0.238% below entry (-0.0357% of NAV); the GLD short's mark is 0.680% below entry, in the short's favour (+0.1052% of NAV). Book unrealised P&L +650.8008402607913 (+0.0694% of NAV).

## Arithmetic tie-out
- Gross ties: 140,512.32942569378 + 143,930.51685077633 = 284,442.84627647011 = `account.gross` (residual 1.1e-11). `committedNotional` 285,763.7472812506 = AAPL cost 140,847.37950795362 + GLD cost 144,916.36777329697, and committed - gross = 1,320.9009887805 = the two unrealised P&Ls added.
- Leverage does NOT tie: gross / NAV = 0.3033661285, but `account.leverage` = 0.30477491278572777, which is `committedNotional` 285,763.7472812506 / NAV 937,622.2756305307 exactly. The field is measured on cost basis, not on the mark gross it is named for (0.14pp; the 2026-12-02 10:36 patrol called this division tied).
- Net ties: long - short = -3,418.18742508255 = `account.net`; cash + net = 937,622.2756305306 = NAV.
- 4.0000 IDR gap: sum(units x `priceIdr`) = 284,446.8462764701 = gross + 4.0000000068, all inside GLD (units x mark 143,934.5168507831 vs `valueIdr` 143,930.51685077633; its P&L is 4.0000000068 above units x (entry - mark)). AAPL ties to 1e-10. Immaterial (0.0000043% of NAV), but `valueIdr` != units x `priceIdr` for GLD.
- GLD units do not reconcile to the fill log: the seven GLD orders/fills net to a short of 0.000478076781165744 units, but the position records 0.023709775007278763 units short, cost 144,916.36777329697 at avg 6,112,093.755795173 = exactly the two newest GLD sells (`ord_mwokutrj005` + `ord_mwu2xtwj001`). The 0.023231698226113019-unit gap is exactly the unpaired filled buy `ord_mw0eheuq001` (0.02323169822611302 at 6,558,884.40, 152,374.02308076035) the position omits. AAPL reconciles exactly.

## Desk decisions (`decisions`: 5 rows, all `action: "skipped"`)
| Strategy | Symbol | Action | Reason | Why it fired |
|---|---|---|---|---|
| `GLD-momentum-lookback30-threshold0` | GLD | skipped | already at target | its -1.00 target is filled by the open short (15.35% of NAV) |
| `IWM-mean_reversion-entry1-5-period10` | IWM | skipped | no entry signal | no IWM position exists (last IWM action was the orphan exit `ord_mwq1q9c9009`) |
| `AAPL-trend-fast10-slow20` | AAPL | skipped | already at target | long 0.02179093985297899 = 14.99% of NAV, the 1.00 target of `ord_mwd8hwod005` |
| `XMRUSD-mean_reversion-entry2-period30` | XMRUSD | skipped | no entry signal | position already closed by `ord_mx1fabgw005` (`reduceOnly`) |
| `GLD-momentum-lookback30-threshold0-02` | GLD | skipped | already at target | second strategy on the same symbol at the same -1.00; skipping avoids doubling |

`refusals` is `[]` and `refusalCount` is 0: the order-risk engine refused nothing. Six promotion refusals are stamped inside the same second (2026-12-02T18:34:03.695Z-.821Z) and the top-level log reports none of them: `CL-mean_reversion-entry1-5-period10` (8 OOS trades < 10), `JPM-mean_reversion-entry1-5-period10` (sharpe 0.54 < 1), `XLE-trend-fast10-slow20` (OOS sharpe -1.40), `XOM-trend-fast10-slow30` (OOS sharpe 0.03), `JPM-mean_reversion-entry1-period30` (24 trades), `XOM-trend-fast10-slow40` (OOS sharpe -0.67).

## Risk state against the hard limits (kill switch off: `risk.killSwitch` false, file `risk-kill-switch`)
| Limit | Value | Live | Status |
|---|---|---|---|
| One instrument <= 20% of NAV | 0.2 | AAPL 14.99%, GLD 15.35% | respected |
| Book <= 100% of NAV | 1.0 | gross 30.34% of NAV | respected |
| Leverage <= 2x | 2 | 0.305x | respected |
| Drawdown <= 25% | 0.25 | 6.24% | respected |
| A day may not lose 5% | 0.05 | not measurable: no account-level daily P&L field; `risk.tradesToday` 0, newest fill 2026-11-29T05:52:49Z | no observable breach |
| <= 6 open positions | 6 | 2 | respected |
| <= 20 trades a day | 20 | 0 | respected |
| One order <= 20% of NAV | 0.2 | largest order 152,374.02308076035 = 16.25% of NAV; engine `orderPctOfNav` <= 0.15009005403241946 | respected |

## CLOSE or HOLD
- AAPL -- HOLD. `AAPL-trend-fast10-slow20` is promoted (promotedAt 2026-12-02T18:34:03.667Z; validation pass, sharpe 1.11, held-out 1.52). Nothing is near a limit (14.99% vs 20%, book 30.34% vs 100%, 0.305x vs 2x, drawdown 6.24% vs 25%, 2 of 6 positions), no promotion was withdrawn, and the snapshot carries no stop/exit level for the strategy, so no exit rule fires. No risk-reduction case.
- GLD -- HOLD. `GLD-momentum-lookback30-threshold0` is promoted (promotedAt 2026-12-02T18:34:03.720Z; sharpe 1.39, held-out 1.05) and `GLD-momentum-lookback30-threshold0-02` is promoted too; 15.35% of NAV vs the 20% cap, +985.85 unrealised, inside every limit. The valuation gap and fill-log gap above are bookkeeping defects, not a risk-reduction exit.
- A risk-reducing exit is never blocked by the risk engine (every order in the log was approved with `warnings: []`, including the reduce-only closes), so a close would have been executable had a limit demanded one. No limit does.

## Defects to raise
1. Leverage is measured on cost basis, not mark gross (see tie-out); the order log repeats it, `postLeverage` = `postGrossPctOfNav` in all 30 records.
2. The GLD position does not reconcile to its own fill log: 0.023231698226113019 units (152,374.02 IDR at fill) of a completed buy is absent from the position.
3. Order netting: `ord_mwd8hwme003` (sell 0.022803830513232964 at 6,463,575.25) then `ord_mwd8hwod005` (buy 0.02179093985297899 at the same price, 71 ms later) traded 288,241.65 IDR gross for a net change of ~6,547 IDR.
4. Lifecycle churn and a stale promotion log: all 50 `promotions` records are stamped between 2026-12-01T16:22:10Z and 2026-12-01T17:52:10Z, while the strategy records show all five promoted strategies re-promoted at 2026-12-02T18:34:03.667Z-.774Z, which that log never captured (newest entry 1796147530451). GLD was demoted at 1794261521867 and IWM at 1795243670044; both re-promoted this tick.
5. Stale labels: all 30 fills read `"currency": "USD"` while carrying `priceIdr` and a book reporting IDR.

**VERDICT: hold both positions -- no limit is near (AAPL 14.99% and GLD 15.35% of NAV vs a 20% cap; book 30.34% vs 100%; leverage 0.305x vs 2x; drawdown 6.24% vs 25%; 2 of 6 positions; 0 trades), both backing strategies are promoted as of this tick and the kill switch is off; the defects to raise are the cost-basis leverage field, the GLD position not reconciling to its own fill log, the 4.0000 IDR GLD valuation gap, order netting and strategy-lifecycle churn.**
