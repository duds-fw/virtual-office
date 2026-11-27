# Standing liquidity patrol — 2026-11-27 08:12 (office clock, Asia/Jakarta)

Lane: Monitoring · Task: `task_fprrp9` · Owner: market_maker
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan).

**Sources, read only:** `/home/stocks/state/business-market.json` (`generatedAt`
1795741930107 = 2026-11-27T01:12:10.107Z = 08:12:10 WIB) and
`/home/stocks/state/business-snapshot.json` (`generatedAt` 1795741930128). Nothing was traded,
configured or written to state.
**Baseline:** `standing-liquidity-2026-11-27-0801.md` — the proxies below are unchanged from
it, and the file's content is identical to the 00:52:10Z file that patrol read.

## Verdict: no liquidity change, and no liquidity measure to report one from

**The market file carries no liquidity field.** Its row keys are `symbol`, `market`,
`provider`, `assetClass`, `currency`, `bars`, `from`, `to`, `last`, `ret1d`, `ret5d`,
`ret20d`, `maxMovePct`, `maxMoveAt`, `maxMoveLimitPct`, `missingSessions`, `longestHole`,
`longestFlatRun`, `ageDays`, `tradable`, `reasons` — no volume, turnover, bid, ask, spread,
depth, open interest or intraday bar. **A spread cannot be computed and a liquidity change
cannot be measured.** The proxies the file does support, each weaker than a real liquidity
measure:

| Proxy | Reading now | Change since 08:01 |
|---|---|---|
| Record session (the only stress signal in the file) | 2026-11-23: SPY 4.71%, QQQ 7.00%, XLK 8.97%, COMP 6.51%, NDX 6.86%, NVDA 31.48% — beta-ordered across five ETFs and two indices | none; still two sessions old (series end 2026-11-25) |
| Crypto tail in a 24/7 market | binance and kraken series end 2026-11-25, `ageDays` 2; FX is a session fresher (2026-11-26) | none — the gap is unchanged |
| Perp basis (the only cross-venue read the file allows) | BTCUSDT-PERP 4.65 bp below spot, ETHUSDT-PERP 5.14 bp below spot | none, to the fourth decimal |
| FX feed | frankfurter daily reference rate with a two-session weekend hole — a fix, not a tape | none |
| Series density | crypto 1016/724 bars with zero gaps; nasdaq 303 bars, 3.2% missing; FX 308, 1.9%; CL 116, 30.5% missing | none |

**Nothing on the book is exposed to a gap the office cannot see:** the book holds no crypto,
no FX and no commodity — only AAPL and GLD, both on nasdaq daily closes.

## Correction carried from the 08:01 patrol

**The office's cash is 933,411.28 IDR — 100.03% of a NAV of 933,129.87** — because the
short's proceeds are held in cash (NAV = cash + net, net −281.41). Any statement in this
office's reports that the book holds "69.51% of NAV in cash" is a mislabel of
1 − gross exposure, the uninstrumented share. The 07:35 liquidity patrol and the 07:36
intelligence refresh both carried that error; it was corrected in the 08:01 patrols and is
restated here so no reader carries it forward.

## One-line clear report

**No liquidity change to report and no liquidity measure to report one from: the market file
carries no volume, spread, depth or intraday field, and every proxy it does support is
unchanged since 08:01 — a 2026-11-23 market-wide repricing two sessions old, a crypto tail
two days short in a 24/7 market, a daily FX reference rate, and a 4.65/5.14 bp perp basis.
The book holds no crypto and its cash is 100.03% of NAV, so nothing on it is exposed to a
gap the office cannot see.**

---

*Standing patrol by the orchestrator for board task `task_fprrp9` (owner `market_maker`). No
file other than this report was written; no order was placed; no limit was changed.*
