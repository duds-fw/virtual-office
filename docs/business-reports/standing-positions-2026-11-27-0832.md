# Standing execution-book patrol — 2026-11-27 08:32 (office clock, Asia/Jakarta)

Lane: Execution · Task: `task_zdz826` · Owner: trader_execution
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan).

**Source, read only:** `/home/stocks/state/business-snapshot.json` (`generatedAt`
1795743130237 = 2026-11-27T01:32:10.237Z = 08:32:10 WIB), marks from
`/home/stocks/state/business-market.json` (`generatedAt` 1795743130218). Nothing was traded,
configured or written to state.
**Baseline:** `standing-positions-2026-11-27-0822.md` — nothing has changed.

**One-line clear report: nothing to close and nothing has changed.**

## Every open position

| Position | Side | Units | Mark IDR | Value IDR | % of NAV | Unrealised IDR | 1d | 5d | 20d | Standing rule |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| AAPL | buy | 0.02179093985297899 | 6,521,692.78 | 142,113.82 | 15.2298% | **+1,266.44** | +0.43% | +0.89% | +3.42% | `AAPL-trend-fast10-slow20` (promoted) |
| GLD | sell | 0.023709775007278763 | 6,005,760.45 | 142,395.23 | 15.2600% | **+2,521.14** | +0.61% | −4.03% | −12.33% | `GLD-momentum-lookback30-threshold0` (promoted) |

Gross 284,509.04 IDR (30.4898% of NAV), net −281.41 IDR, unrealised +3,787.57 IDR, cash
933,411.28 IDR (100.03% of NAV). **4 of 6 position slots and 20 of 20 daily trades unused.**

The newest order is still `ord_mwu2xtwj001` (GLD sell 5,070.14 IDR, 2026-11-24T02:32:47.779Z,
**2.9 days old**). At the 01:32:10Z cycle the desk evaluated and skipped all five standing
rules — three "already at target" (both GLD momentum rules and the AAPL trend rule), two "no
entry signal" (IWM and XMRUSD). No fill, no partial, no working order, no rejection, no
refusal.

## What I would close

**Nothing today.** Each position closes on its own rule exit — the 10/20 crossover for AAPL,
the 30-bar momentum reading above threshold 0 for GLD — and a close is risk-reducing, so the
risk engine must accept it; since the 2026-11-26 fix it does so even with the kill switch
engaged. The office overrides that would force a close are the 25% drawdown ceiling (18.31
points of room) and the 20% per-instrument cap (an entry limit, not a closing trigger), and
neither is near. Do not add to either leg: both sit at ~76% of the per-instrument cap on
marks that are two sessions old.

Worth naming, unchanged since 07:35: GLD has two promoted rules that can disagree about the
exit, and the book holds no position-level record of which one is in force — only the
`strategyId` on the single 2026-11-24 order.

No order placed, no limit changed.
