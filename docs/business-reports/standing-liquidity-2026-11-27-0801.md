# Standing liquidity patrol — 2026-11-27 08:01 (office clock, Asia/Jakarta)

Lane: Monitoring · Task: `task_2yexsj` · Owner: market_maker
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan; this standing patrol is the market maker's quarter-hour work).

**Sources, read only:** `/home/stocks/state/business-market.json` (`date` 2026-11-27,
`generatedAt` 1795740730025 = 2026-11-27T00:52:10.025Z = 07:52:10 WIB) and
`/home/stocks/state/business-snapshot.json` (`generatedAt` 1795740730038 =
2026-11-27T00:52:10.038Z). Nothing was traded, configured or written to state.
**Baseline:** `standing-liquidity-2026-11-27-0735.md` (this morning's earlier patrol).

## Verdict: still no liquidity change to report — and still no liquidity measure to report one from

**The market file carries no liquidity field, and its shape has not changed.** The instrument
row keys are `symbol`, `market`, `provider`, `assetClass`, `currency`, `bars`, `from`, `to`,
`last`, `ret1d`, `ret5d`, `ret20d`, `maxMovePct`, `maxMoveAt`, `maxMoveLimitPct`,
`missingSessions`, `longestHole`, `longestFlatRun`, `ageDays`, `tradable`, `reasons` — **no
volume, no turnover, no bid, no ask, no spread, no depth, no open interest, no intraday bar**.
A spread cannot be computed and a liquidity change cannot be measured. What follows is the
proxy set the file *does* support, each of them weaker than a real liquidity measure, stated
as such.

**The file's content is identical to the 00:22:09Z file this morning's patrol read** — same
closes, same returns, same bar counts, same missing-session counts, same longest holes, same
series end dates, same three exclusions, `gaps` still empty. Only `generatedAt` moved.

| Family | Instruments | Series density | Data gaps | Tradable |
|---|---|---|---|---|
| nasdaq (stocks, etf, index) | 16 | 303 bars, 2025-09-15 → 2026-11-25 | 10 missing sessions (3.2%), longest hole 1 | 15 of 16 (NVDA refused) |
| frankfurter (fx) | 5 | 308 bars, 2025-09-15 → 2026-11-26 | 6 missing (1.9%), longest hole 2 | 5 of 5 |
| binance / kraken (crypto) | 6 | 1016 bars (binance, from 2024-02-14), 724 (kraken, from 2024-12-02) | 0 missing, 0 holes | 6 of 6 |
| binance_perp (futures) | 2 | 1016 bars, from 2024-02-14 | 0 missing, 0 holes | 2 of 2 |
| alphavantage (commodity/futures) | 2 | 116 bars (CL), 0 bars (GC) | CL: 51 of 167 missing (30.5%) | 0 of 2 |

**The densest data in the file is crypto, the sparsest and most broken is commodities**, and
the two the desk actually holds positions in (nasdaq) sit in the middle with 3.2% of sessions
missing and a one-session hole.

## The things that merit notice, re-verified against the new file

**1. The 2026-11-23 session is the only stress signal in the file, and it is two sessions
old.** The record session is dated 2026-11-23 for SPY (4.71%), QQQ (7.00%), XLK (8.97%),
COMP (6.51%), NDX (6.86%) and NVDA (31.48%) — a market-wide repricing ordered by beta, which
is the signature of liquidity drying up in the most liquid instruments the office follows.
`maxMovePct` is a magnitude with no direction recorded, so the file cannot say sell-off or
rally; it does say the shock was simultaneous and beta-ordered across five ETFs and two
indices, which is what a liquidity event looks like in daily data. **It is in the past:** the
series end on 2026-11-25 and the shock is two sessions back. Nothing in the new file suggests
a new one since.

**2. The crypto tail is a day short, and crypto trades 24/7.** The binance and kraken series
end on 2026-11-25, `ageDays` 2 — a two-session gap in a market that never closes, while the
FX series is a session fresher (2026-11-26). **The office's last crypto price may therefore
be materially stale against the live market, and with no spread, volume or intraday field
there is no way to size the gap.** The exposure is contained today — the book holds no crypto
— but one of the five promoted rules is crypto (`XMRUSD-mean_reversion-entry2-period30`), and
XMRUSD leads the one-session and five-session tables at +1.50% and +13.60%, so this is a live
gap in the thesis lane, not a theoretical one.

**3. The FX feed is a reference rate, not a venue tape.** The five FX pairs come from
frankfurter, a daily reference-rate publisher with a two-session hole at weekends. Its `last`
is a fix, and the office trades it as if it were a price. That is a defensible paper-trading
choice and not a defect, but it means the office's FX marks carry no information about the
spread it would pay to cross, and nothing in the file would ever tell it.

**4. The perp basis is the one direct cross-venue read the file allows, and it has not
moved.** BTCUSDT-PERP trades **4.65 bp** below BTCUSDT spot (60,429.90 against 60,458.01)
and ETHUSDT-PERP **5.14 bp** below ETHUSDT (1,691.78 against 1,692.65) — the same readings
as the 07:35 patrol. A basis that tight across two venues is consistent with a liquid,
arbitraged market and with nothing worse; but it is computed from daily closes, so it cannot
detect an intraday dislocation — the one thing a market maker would most want to see.

## Correction to the 07:35 patrol

**The 07:35 report's closing line says the office holds "69.51% of NAV in cash". That
figure is wrong.** Cash is **933,411.28 IDR against a NAV of 933,129.87 IDR — 100.03% of
NAV** — because the short's proceeds are held in cash: NAV = cash + net, and net is
−281.41 IDR. **69.51% is 1 − gross exposure (30.49%), the uninstrumented share of the book,
not cash.** The underlying numbers in the 07:35 report were right (cash 933,411.28, gross
30.49%); the label was not. The error understated the office's cash and so was conservative.
Nothing on the book changes: the office holds no crypto and no instrument it cannot price.

## One-line clear report

**No liquidity change to report, and no liquidity measure to report one from: the market file
carries no volume, spread, depth or intraday field, so the office's liquidity picture is made
of proxies — a two-sessions-old market-wide repricing dated 2026-11-23, a crypto tail two
days short in a 24/7 market, a daily reference-rate feed standing in for FX, and a 4.65/5.14 bp
perp basis, all of them unchanged from the 07:35 patrol. The book holds no crypto and its
cash is 100.03% of NAV (a 69.51% figure in this morning's report was a mislabel of the
uninstrumented share, corrected above).**

---

*Standing patrol by the orchestrator for board task `task_2yexsj` (owner `market_maker`). No
file other than this report was written; no order was placed; no limit was changed.*
