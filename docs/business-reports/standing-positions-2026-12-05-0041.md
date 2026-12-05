# Standing execution-book patrol — 2026-12-05 00:41

Source: `/home/stocks/state/business-snapshot.json` (`date` 2026-12-05, `generatedAt` 1796408225048 = 2026-12-04T18:17:05.048Z = **2026-12-05 01:17:05.048 WIB**, UTC+7; the title's 00:41 is the tick label, 36 min 04 s before the snapshot's own epoch — both stated, neither reconciled by hand). NAV 930,108.743814535, cash 934,359.4593985367, gross 282,467.5970174938, net -4,250.7155840016785, leverage 0.3022885202270228, drawdown 6.989%, realized P&L -57,037.73798869802, fees 8,069.239414769361, 2 open positions, 0 trades today, kill switch false. IDR, simulated capital only: no live broker, no real order, no external publishing.

## Open positions (2 of `risk.limits.maxOpenPositions` 6 — **4 slots free**)

| Symbol | Market | Side | Units | Entry (`avgPriceIdr`) | Mark (`priceIdr`) | Notional (`valueIdr`) | Unrealised P&L | % of NAV | vs 20% cap |
|---|---|---|---|---|---|---|---|---|---|
| AAPL | equities | buy | 0.02179093985297899 | 6,463,575.25 | 6,383,774.25 | 139,108.44071674606 | -1,738.9387912075763 | 14.9561% | inside |
| GLD | etfs | sell | 0.022720791902352724 | 6,175,568.920000001 | 6,309,602.10 | 143,359.15630074774 | -3,045.3399907905573 | 15.4132% | inside |

AAPL's mark is 1.2346% below entry (-0.1870% of NAV); the GLD short's mark is 2.1704% **above** entry, against the short (-0.3274% of NAV). Book unrealised **-4,784.278781998134** (-0.5144% of NAV). Largest line GLD at 15.4132% of NAV vs the 20%-of-NAV single-instrument limit — 4.59 pp of headroom.

## Arithmetic tie-out
- **Gross ties exactly:** 139,108.44071674606 + 143,359.15630074774 = 282,467.5970174938 = `account.gross` (residual 0). Gross/NAV = **0.30369309 = 30.3693%**.
- **NAV ties as cash + signed net, not cash + sum of values:** net = long - short = -4,250.7155840016785 = `account.net` exactly; cash + net = 930,108.743814535 = `account.nav` exactly. The naive identity cash + sum(position values) = 1,216,827.0564160305 does **not** equal NAV: the GLD leg is a short, so its 143,359.15630074774 is a liability to subtract, not an asset. The file's arithmetic is right; `account.net` does reconcile to the positions.
- **Leverage does NOT tie to gross:** gross/NAV = 0.30369309, but `account.leverage` = 0.3022885202270228 = `committedNotional` 281,161.19581791083 / NAV exactly — cost basis, not the mark gross it is named for (0.14 pp). The order log repeats it: `ord_mx7a8432003` `postLeverage` 0.30066452181027387 vs `postGrossPctOfNav` 0.30062062337055545.
- **Committed ties to position cost:** AAPL 140,847.37950795362 + GLD 140,313.81630995718 = 281,161.1958179108 = `account.committedNotional`; gross - committed = +1,306.401199582981 = AAPL unrealised plus the GLD short's unrealised sign-flipped.
- **Values tie to units x mark, no gap:** AAPL 139,108.44071674606, GLD 143,359.15630074774 — the 4.0000 IDR GLD gap of 2026-12-03 is gone. **Units reconcile to the fill log exactly:** GLD's 10 fills net -0.022720791902352725 vs recorded 0.022720791902352724 (1e-18); AAPL's 3 fills net +0.02179093985297899, exact. The unpaired GLD buy flagged on 2026-12-03 is netted out.

## Desk decisions (`decisions`: 4 rows, all `action: "skipped"` — **no trade was taken**)

| Strategy | Symbol | Action | Reason | Why it fired |
|---|---|---|---|---|
| `GLD-momentum-lookback30-threshold0` | GLD | skipped | already at target | its -1.00 target is filled by the open short (15.4132% of NAV) |
| `IWM-mean_reversion-entry1-5-period10` | IWM | skipped | no entry signal | no IWM position; last IWM order was the orphan exit `ord_mwq1q9c9009` |
| `AAPL-trend-fast10-slow20` | AAPL | skipped | already at target | long 0.02179093985297899 = 14.9561% of NAV, the 1.00 target of `ord_mwd8hwod005` |
| `XMRUSD-mean_reversion-entry2-period30` | XMRUSD | skipped | no entry signal | position already closed by `ord_mx1fabgw005` |

No row is a trade: all four are `skipped`, and `orders` carries no new entry — the newest order is `ord_mx7a8432003`, created 2026-12-03T08:17:45Z. `refusals` is `[]`, `refusalCount` 0; all 30 orders in the log are `status: "filled"` with `warnings: []`.

## Risk state against the hard limits (kill switch off: `risk.killSwitch` false, file `risk-kill-switch`)

| Limit | Measured | Limit | Status |
|---|---|---|---|
| One instrument <= 20% of NAV | AAPL 14.9561%, GLD 15.4132% | 0.2 | CLEAR |
| Whole book <= 100% of NAV | gross 30.3693% of NAV | 1.0 | CLEAR |
| Leverage <= 2x | 0.3023x as filed (cost basis); 0.3037x on mark gross | 2 | CLEAR |
| Drawdown <= 25% | 6.9891% | 0.25 | CLEAR |
| A day may not lose 5% | not measurable: no account-level daily P&L field; `tradesToday` 0, newest fill 2026-12-03T08:17:45Z | 0.05 | CLEAR (no observable breach) |
| <= 6 open positions | 2 (4 free) | 6 | CLEAR |
| <= 20 trades a day | 0 | 20 | CLEAR |
| One order <= 20% of NAV | largest 152,374.02308076035 (`ord_mw0eheuq001`) = 16.38% of current NAV, 15.51% of the NAV the engine measured then; engine max `orderPctOfNav` 0.1501353484600555 | 0.2 | CLEAR |

Eight limits checked: **eight CLEAR, zero BREACH.** The daily-loss limit is unmeasurable from this file, not merely unused — `account` carries cumulative `realizedPnl` and `feesPaid` but no per-day field, and the only daily measurement (`dailyChangePct` -0.0031366606577030672) is dated 2026-12-03, not today.

## CLOSE or HOLD
- **AAPL — HOLD.** `AAPL-trend-fast10-slow20` is promoted (`promotedAt` 1796408224557 = 2026-12-04T18:17:04.557Z, this tick); the desk's recorded decision this tick was `skipped / already at target`. 14.9561% of NAV vs 20%, book 30.3693% vs 100%, 0.3023x vs 2x, drawdown 6.99% vs 25%, 2 of 6 positions, 0 trades, kill switch off; the strategy record carries no stop or exit level, so no exit rule fires. No risk-reduction case, and I recommend no trade the desk did not take and the engine did not approve.
- **GLD — HOLD.** `GLD-momentum-lookback30-threshold0` is promoted (`promotedAt` 1796408224632 = 2026-12-04T18:17:04.632Z, this tick); decision `skipped / already at target`. The duplicate `GLD-momentum-lookback30-threshold0-02` was **demoted** at 1796374672008 (2026-12-04T06:27:52Z, "promotion refused: out-of-sample sharpe 0.36 is below 0.5") and its record now reads `status: "research"`. 15.4132% of NAV vs 20%, -3,045.34 unrealised, inside every limit; the 2026-12-03 valuation and fill-log gaps are closed.
- A risk-reducing exit is never blocked by the engine (every order was approved with `warnings: []`, including the reduce-only closes), so a close would have been executable had a limit demanded one. No limit does.

## Defects to raise
1. **`account.leverage` is cost-basis, not the mark gross it is named for:** equals `committedNotional`/NAV (0.3022885202270228) vs gross/NAV 0.30369309; the order log repeats it (`postLeverage` 0.30066452181027387 vs `postGrossPctOfNav` 0.30062062337055545 on `ord_mx7a8432003`). Inside 2x either way.
2. **Title time and snapshot epoch disagree:** `generatedAt` = 2026-12-05 01:17:05.048 WIB, the title says 00:41 (36 min 04 s earlier); the file's `date` (2026-12-05) agrees with the epoch. Stated, not reconciled.
3. **A refusal the refusal log does not count:** `demotions[0]` records a refused promotion (out-of-sample sharpe 0.36 < 0.5) while `refusals` is `[]` and `refusalCount` is 0 — promotion refusals are absent from the top-level counters.
4. **Stale promotion log:** all 50 `promotions` records fall in 2026-12-01T16:22:10Z–17:52:10Z (newest 1796147530451), while the strategy records show GLD (1796408224632), AAPL (1796408224557) and IWM (1796408224653) re-promoted at 2026-12-04T18:17:04Z, this tick, which the log never captured. Open since 2026-12-03.
5. **Order churn at the newest tick:** `ord_mx7a841o001` (buy 0.023709775007278763 @ 6,175,568.92, reduceOnly) and 50 ms later `ord_mx7a8432003` (sell 0.022720791902352724 @ the same price) traded 286,735.16594510071 IDR gross to move the net short 0.021731808804926039 units (-134,190.48 IDR) — 2.14x gross churn on the net change.
6. **Stale currency labels:** all 30 fills carry `"currency": "USD"` while every price is `priceIdr` and the book reports IDR (`capital.currency` "IDR", 1,000,000).
7. **Order-size limit not measured on reduce-only orders:** the largest order, `ord_mw0eheuq001` (152,374.02308076035 IDR), was approved with `reduceOnly: true`, `postPositionPctOfNav: 0` and **no** `orderPctOfNav` field — no order-size measurement was taken. Its notional is still inside 20% (16.38% of current NAV), so a measurement gap, not a breach.

**VERDICT: HOLD both positions — no limit is near (AAPL 14.9561%, GLD 15.4132% of NAV vs a 20% cap; book 30.3693% vs 100%; leverage 0.3023x vs 2x; drawdown 6.99% vs 25%; 2 of 6 positions, 4 slots free; 0 trades, 0 refusals), both backing strategies promoted this tick, the duplicate GLD strategy demoted, kill switch off. Eight limits: eight CLEAR, zero BREACH. The seven defects are bookkeeping/reporting defects, not risk-reduction triggers. Simulated capital only — no live broker, no real order, no external publishing.**
