# Standing execution-book patrol — 2026-11-27 08:12 (office clock, Asia/Jakarta)

Lane: Execution · Task: `task_q5mvz4` · Owner: trader_execution
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan).

**Source, read only:** `/home/stocks/state/business-snapshot.json` (`generatedAt`
1795741930128 = 2026-11-27T01:12:10.128Z = 08:12:10 WIB), with the market marks from
`/home/stocks/state/business-market.json` (`generatedAt` 1795741930107). Nothing was traded,
configured or written to state.
**Baseline:** `standing-positions-2026-11-27-0801.md` — the book has not moved.

## The book — every open position

| Position | Side | Units | Mark IDR | Value IDR | % of NAV | Unrealised IDR | 1d | 5d | 20d | Standing rule |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| AAPL | buy | 0.02179093985297899 | 6,521,692.78 | 142,113.82 | 15.2298% | **+1,266.44** | +0.43% | +0.89% | +3.42% | `AAPL-trend-fast10-slow20` (promoted) |
| GLD | sell | 0.023709775007278763 | 6,005,760.45 | 142,395.23 | 15.2600% | **+2,521.14** | +0.61% | −4.03% | −12.33% | `GLD-momentum-lookback30-threshold0` (promoted) |

Two positions, gross 284,509.04 IDR (30.4898% of NAV), net −281.41 IDR, unrealised +3,787.57
IDR, cash 933,411.28 IDR (100.03%). **4 of 6 position slots and 20 of 20 daily trades
unused.**

**Nothing has changed.** The newest order is still `ord_mwu2xtwj001` (GLD sell 5,070.14 IDR,
2026-11-24T02:32:47.779Z, **2.9 days old**); the desk evaluated and skipped all five
standing rules at the 01:12:10Z cycle — three "already at target" (both GLD momentum rules
and the AAPL trend rule), two "no entry signal" (IWM, XMRUSD). No fill, no partial, no
working order, no rejection, no refusal.

## What I would close

**Nothing, today.** Both positions are inside their limits, both are carried by a promoted
rule, both are in profit, and the marks are two sessions old (series end 2026-11-25) — a
close now would be a decision made on a stale price.

| Position | What I would close | On what condition | How it must execute |
|---|---|---|---|
| AAPL long | the whole 142,113.82 IDR | `AAPL-trend-fast10-slow20` signals the 10-bar fast moving average back below the 20-bar slow one — the rule's own exit, to zero target weight | a close is risk-reducing: the risk engine must accept it, and since 2026-11-26 it does even with the kill switch engaged |
| GLD short | the whole 142,395.23 IDR | `GLD-momentum-lookback30-threshold0` signals a 30-bar momentum reading above the threshold of 0 — the rule's own exit, to zero target weight | same: a close is risk-reducing and must be accepted by the risk engine |

**The office's own overrides**, not the market's: the drawdown ceiling at 25% (today 6.687%,
18.31 points of room) and the per-instrument cap at 20% of NAV (today 15.26% on GLD — an
*entry* limit, not a closing trigger). Neither is near.

## One thing worth naming, unchanged since 07:35

**The short is carried by one rule while two are promoted on the same instrument.** GLD has
two standing rules — `GLD-momentum-lookback30-threshold0` (threshold 0) and
`GLD-momentum-lookback30-threshold0-02` (threshold +2%) — and the desk skipped both as
"already at target". The book's only record of which rule owns the short is the
`strategyId` on a single order (`ord_mwu2xtwj001`, 2026-11-24). **The two rules can disagree
about the exit**, and the book holds no position-level record of which is in force. It
remains the one item on this patrol's list worth a decision.

## One-line report

**Nothing to close and nothing has changed: two positions — AAPL long 142,113.82 IDR
(+1,266.44) and GLD short 142,395.23 IDR (+2,521.14) — both inside their caps, both on
promoted rules, 30.4898% gross, 4 of 6 slots free, the newest order 2.9 days old and all
five standing rules skipped again at 01:12Z; each leg closes only on its own rule's exit
signal, and a close is risk-reducing so the risk engine must accept it.**

---

*Standing patrol by the orchestrator for board task `task_q5mvz4` (owner `trader_execution`).
No file other than this report was written; no order was placed; no limit was changed.*
