# Standing execution-book patrol — 2026-12-02 10:36

Source: `/home/stocks/state/business-snapshot.json` (`date` 2026-12-02, `generatedAt` 1796179397696 = 2026-12-02T02:43:17Z). NAV **938,080.5034918603 IDR**, cash 941,040.4630556132, gross 286,233.19978526025, leverage 0.30462603818919487, drawdown 6.19%, 2 open positions, 0 trades today, kill switch off. Simulated capital; no live broker.

## Open positions (2 of `risk.limits.maxOpenPositions` 6)

| Symbol | Side | Units | Entry (`avgPriceIdr`) | Mark (`priceIdr`) | Notional (`valueIdr`) | Unrealised P&L | % of NAV |
|---|---|---|---|---|---|---|---|
| AAPL | buy | 0.02179093985297899 | 6,463,575.25 | 6,499,794 | 141,636.62011075372 | +789.2406028000827 | 15.10% |
| GLD | sell | 0.023709775007278763 | 6,112,093.755795173 | 6,098,606.15 | 144,596.57967450656 | +319.78809879044246 | 15.41% |

AAPL entry → mark is **+0.56%** ((6,499,794 − 6,463,575.25) / 6,463,575.25). GLD is a short whose mark sits **0.22% below** its entry, i.e. in the position's favour.

Arithmetic ties out: 141,636.62011075372 + 144,596.57967450656 = 286,233.19978526028 = `account.gross`; ÷ 938,080.5034918603 = 0.304626 = `account.leverage`; long − short = −2,959.95956375284 = `account.net`. `committedNotional` 285,763.7472812506 is cost basis (AAPL 140,847.37950795362, GLD 144,916.368), so gross − cost = 469.45 rather than the 1,109.03 of unrealised P&L — the GLD short's mark value sits *below* its cost while its P&L is positive. Expected, not an error.

## Order execution

All 30 orders are `status: "filled"` and pair 1:1 with 30 fills by `orderId`. The 12 most recent fills match their orders exactly on symbol, side, units and `priceIdr`, with `fill.at` == `order.createdAt`. No duplicate `orderId`, no duplicate `fill.id`, no order without a fill, no resting order. **Price outside the day's bar range: not in the snapshot** — it carries no OHLC/bars per symbol, so that test cannot be run here.

## Two order-sequence anomalies (0 fill-level anomalies)

1. **AAPL flip at an identical price, 71 ms apart.** `ord_mwd8hwme003` sell 0.022803830513232964 @ 6,463,575.25 (createdAt 1794468977510, `reduceOnly` true, `postPositionPctOfNav` 0) then `ord_mwd8hwod005` buy 0.02179093985297899 @ 6,463,575.25 (createdAt 1794468977581). Two opposite-sign signals on one symbol executed as two gross orders: 288,241.65 IDR traded at the same price for a net change of 0.001012890660253974 units (~6,547 IDR).
2. **GLD orphan-exit then re-short.** `ord_mwe95qfj003` buy 0.021305066894913596 @ 6,636,964.75 ("orphan exit: strategy … is not promoted", 1794530555407); the strategy is re-promoted 7.2 days later and `ord_mwokutrj005` sells 0.022847996072243058 @ 6,120,721.98 (1795154863663). Bought back at 6,636,964.75 and re-shorted at 6,120,721.98: 516,242.77 IDR/unit given up ≈ **−10,999 IDR**, plus double fees. Same shape in IWM: buy 0.02898414701193864 @ 4,824,921.42 (1795154863696) → orphan-exit sell @ 4,686,468.43 (1795243670217), **−4,012.94 IDR** in 1.0 day.
3. Labels: all fills read `"currency": "USD"` while carrying `priceIdr` and a book that reports IDR (`capital.currency`). Standing label defect, unchanged.

## The desk's five skip decisions (`refusals` empty, `refusalCount` 0 — nothing blocked)

| # | Strategy | Symbol | Reason | Why it fired |
|---|---|---|---|---|
| 1 | `GLD-momentum-lookback30-threshold0` | GLD | already at target | its −1.00 target is filled by the open short (0.023709775007278763 units, 15.41% of NAV) |
| 2 | `IWM-mean_reversion-entry1-5-period10` | IWM | no entry signal | no IWM position (last action the orphan exit at 1795243670217); indicator not at its entry threshold |
| 3 | `AAPL-trend-fast10-slow20` | AAPL | already at target | long 0.02179093985297899 = 15.10% of NAV ≈ the 1.00 target set by `ord_mwd8hwod005` |
| 4 | `XMRUSD-mean_reversion-entry2-period30` | XMRUSD | no entry signal | position already closed by `ord_mx1fabgw005` (`reduceOnly`, `postPositionPctOfNav` 0); no fresh signal to re-open |
| 5 | `GLD-momentum-lookback30-threshold0-02` | GLD | already at target | second strategy on the same symbol pointing at the same −1.00; skipping avoids doubling |

## Signal versus execution

Execution matches its signals mechanically — every fill is its order at its order's own price, so the book holds exactly what the five strategies say it should hold. What does not match is the signal *sequence*: opposite-sign races are executed gross rather than netted (AAPL), and demote-then-re-promote cycles buy back high and re-sell low (GLD, IWM), spending ≈15,000 IDR on round trips against +1,109.03 of unrealised P&L on the whole book. **VERDICT: hold both positions** — both sit under the 20% single-instrument limit (19% and 17% of it) and nothing is orphaned; the defect to raise is order netting and strategy-lifecycle churn, not the fills.
