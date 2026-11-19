# Standing liquidity & market-making patrol — 2026-11-20 02:18 (Jakarta)

Sources: `/home/stocks/state/business-market.json` (`generatedAt` 1795115897974) and
`/home/stocks/state/business-snapshot.json` (`generatedAt` 1795115897986). The two
files come from the same desk run, so the market pack is current, not a stale cache.
Scope note: this is a simulated research and trading desk — no live trading, no real
capital, no orders are recommended below.

## Instruments checked

| Family (market) | Count | Symbols | Tradable | Last bar / ageDays | Data-integrity flag |
|---|---|---|---|---|---|
| equities (nasdaq) | 8 | AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM | all `true` | 2026-11-18, ageDays 2 | none (`reasons: []`) |
| etfs (nasdaq) | 6 | SPY, QQQ, IWM, XLK, XLE, GLD | all `true` | 2026-11-18, ageDays 2 | none |
| indices (nasdaq) | 2 | COMP, NDX | all `true` | 2026-11-18, ageDays 2 | none |
| fx (frankfurter) | 5 | EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD | all `true` | 2026-11-19, ageDays 1 | none |
| crypto spot (binance) | 3 | BTCUSDT, ETHUSDT, SOLUSDT | all `true` | 2026-11-18, ageDays 2 | none |
| crypto perp (binance_perp) | 2 | BTCUSDT-PERP, ETHUSDT-PERP | all `true` | 2026-11-18, ageDays 2 | none |
| futures (alphavantage) | 2 | CL, GC | both `false` | CL: 2026-11-18, ageDays 2; GC: none | CL: "30.6% of expected sessions missing"; GC: "no cached series" |

28 instruments in total. File-level `gaps` is `[]`.

## Quote quality as recorded

**No liquidity statistic of any kind exists in `business-market.json`.** A search for
`spread`, `volume`, `bid`, `ask`, `depth`, `liquidity` and `slippage` across both
state files returns no match. The market file carries only bar-derived statistics per
instrument: `bars`, `from`, `to`, `last`, `ret1d`/`ret5d`/`ret20d`, `maxMovePct`,
`maxMoveAt`, `maxMoveLimitPct`, `missingSessions`, `longestHole`, `longestFlatRun`,
`ageDays`, `tradable` and `reasons`. There is no quoted price, no two-sided market,
no traded volume and no depth. Nothing is estimated here in its place.

What a market maker can conclude from that absence: the price series are dense enough
for signal generation (298 nasdaq bars, 303 fx, 1009 crypto, with uniform holes), and
the desk can see *where* price has been, but it cannot see the cost of crossing or the
probability of being filled. Consequently the desk cannot set a quoted spread, cannot
size a quote against depth or ADV, cannot estimate fill probability or adverse
selection, and cannot measure realised spread cost. The snapshot does not close the
gap: all 24 orders in `orders[]` are `"type": "market"` and every fill records a
single `priceIdr`, so there is no second price anywhere to compare against.

What cannot be concluded: nothing at all about the desk's quoted liquidity. Any spread
or depth assumption for these names would have to come from the upstream providers
(nasdaq, frankfurter, binance), not from the recorded state.

## Inventory against the caps

| Line | Value | Source field |
|---|---|---|
| Open position | AAPL buy, 0.02179093985297899 units @ 6,433,622.30 IDR = 140,194.68 IDR | `positions[0]` |
| Unrealised | −652.70 IDR | `positions[0].unrealisedPnlIdr` |
| NAV / cash | 933,543.73 / 793,349.05 IDR | `account.nav`, `account.cash` |
| Gross = net | 140,194.68 IDR = 15.02% of NAV | `account.gross`, `account.net` |
| Per-instrument cap (20%) | 186,708.75 IDR — AAPL uses 15.02%, headroom **46,514.07 IDR** | `risk.limits.maxPositionPct` |
| Gross cap (100%) | 933,543.73 IDR — **84.98% unused** (793,349.05) | `risk.limits.maxGrossExposurePct` |
| Leverage | 0.1502x vs 2x cap | `account.leverage`, `risk.limits.maxLeverage` |
| Drawdown | 6.65% vs 25% cap | `account.drawdownPct` |
| Positions / trades today | 1 of 6; 0 of 20 | `account.openPositions`, `risk.tradesToday` |
| Kill switch / refusals | off; `refusals: []`, `refusalCount: 0` | `risk.killSwitch` |

Quoting does **not** create inventory beyond the limits as long as size is bounded by
the *per-instrument* cap, not the per-order cap: the 20% order cap (186,708.75 IDR)
is looser than the room actually left in AAPL (46,514.07 IDR), so an AAPL buy quote
above ~46.5k IDR would breach `maxPositionPct` and must be refused. A quote in a name
not currently held would open a new position — 5 of 6 slots and 793,349.05 IDR of
gross room exist, so the binding constraint on new-name quoting is risk headroom, not
position count. No quote needs to be withdrawn: there is no live quote to withdraw
(no limit or post-only order exists, and `orders[]` shows only filled market orders),
and the single open position sits inside every cap.

## Findings

1. **No quote-quality data exists for any of the 28 instruments.** `business-market.json`
   holds only bar-derived statistics; `spread`, `volume`, `bid`, `ask`, `depth`,
   `liquidity` and `slippage` appear nowhere in either state file. Liquidity for the
   desk's ~140k IDR order sizes is therefore unmeasured, and no spread can be quoted
   from the recorded state.
2. **The desk has no quoting mechanism in use.** All 24 entries in `orders[]` are
   `"type": "market"` and every fill carries one `priceIdr`; no limit, post-only or
   maker order exists. The desk executes, it does not make markets.
3. **No market-making strategy exists in the roster.** All 14 entries in `strategies[]`
   are `trend` (7), `mean_reversion` (6) or `momentum` (1); the two promoted ones are
   `IWM-mean_reversion-entry1-5-period10` and `AAPL-trend-fast10-slow20`, both
   directional. Any market-making capability would be new, not a reconfiguration.
4. **A second, unvalidated CL strategy was created today.** `CL-mean_reversion-entry1-5-period10`
   has `createdAt` 1795114465725 (2026-11-20), thesis `thesis-2026-11-20.md`, `status:
   "research"`, `validation: null`, `promotedAt: null`. Its metrics are measured on
   111 bars of CL — the series the market file flags as `tradable: false` with
   "30.6% of expected sessions missing" — with out-of-sample Sharpe 2.809 built on
   only 6 out-of-sample trades, below the 10-trade floor the same desk applied when
   promoting AAPL-trend-fast10-slow20 (11 OOS trades). The sibling
   `CL-mean_reversion-entry1-period10` has `validation.result: "fail"`
   (in-sample Sharpe 0.9922 vs the 1.0 floor). Neither can trade or quote.
5. **The two flagged instruments remain untradable and unheld.** CL: `tradable: false`,
   111 bars, 49 missing sessions, `longestHole` 3, last 98.85, ageDays 2. GC:
   `tradable: false`, `bars: 0`, "no cached series", and no `last`/`ageDays` at all.
   Neither appears in `positions[]`, and no strategy is promoted on either.
6. **Staleness is uniform and the equity pack is one session behind the fx pack.** 26
   instruments sit at ageDays 2 (last bar 2026-11-18); the 5 fx instruments sit at
   ageDays 1 (2026-11-19). The whole nasdaq block shares `missingSessions: 10` and
   `longestHole: 1` — uniform, not an outlier — and the fx block shares
   `missingSessions: 6`, `longestHole: 2`. GC is the only instrument with no age.
7. **Distance to the daily-loss cap cannot be self-certified.** `risk.limits.maxDailyLossPct`
   is 0.05, but the snapshot has no daily P&L field — only cumulative
   `realizedPnl` −59,725.28 and `feesPaid` 6,078.29. Fees are 10.2% of the realised
   loss; the realised loss is 6.39% of the 1,000,000 capital and drawdown stands at
   6.65% against the 25% cap.
8. **The desk is idle and unblocked.** `tradesToday: 0`, `killSwitch: false`,
   `refusals: []`, and today's two `decisions[]` are both `skipped` — IWM
   ("no entry signal") and AAPL ("already at target") — with both promoted
   strategies re-validated by QA in this same run.

**Verdict: FLAG — the recorded state contains no spread, volume, bid/ask or depth
figure for any instrument, so a market maker cannot price, size or justify a quote
from it; and a new unvalidated CL strategy (`CL-mean_reversion-entry1-5-period10`,
`validation: null`) now sits on a series the market file marks `tradable: false`.
The book's own risk state is otherwise inside every cap, no quote is live, and
nothing needs to be withdrawn.**
