# Standing liquidity patrol — 2026-11-27 07:35 (office clock, Asia/Jakarta)

Lane: Monitoring · Task: `task_831klz` · Owner: mm
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan; this standing patrol is the market maker's quarter-hour work).
First liquidity patrol in the office's history — there is no earlier report to patrol against.

**Sources, read only:** `/home/stocks/state/business-market.json` (`generatedAt`
1795738929989 = 2026-11-27T00:22:09Z = 07:22:09 WIB) and
`/home/stocks/state/business-snapshot.json` (`generatedAt` 1795738930001). Nothing was traded,
configured or written to state.

## Verdict: no liquidity change — and the liquidity question cannot be answered from the data the office holds

**The market file has no liquidity fields at all.** It carries `symbol`, `market`, `provider`,
`assetClass`, `currency`, `bars`, `from`, `to`, `last`, `ret1d/ret5d/ret20d`, `maxMovePct`,
`maxMoveAt`, `maxMoveLimitPct`, `missingSessions`, `longestHole`, `longestFlatRun`,
`ageDays`, `tradable` and `reasons`. There is no volume, no turnover, no bid/ask, no spread,
no depth, no open interest, no intraday bar and no range high/low. **A spread cannot be
computed and a liquidity change cannot be measured.** What follows is therefore the set of
proxies the file *does* support, each of them weaker than a real liquidity measure, stated as
such.

## What the file can say, by family

| Family | Instruments | Series density | Data gaps | Tradable |
|---|---|---|---|---|
| nasdaq (stocks, etf, index) | 16 | 303 bars, 2025-09-15 → 2026-11-25 | 10 missing sessions (3.2%), longest hole 1 | 15 of 16 (NVDA refused) |
| frankfurter (fx) | 5 | 308 bars, 2025-09-15 → 2026-11-26 | 6 missing (1.9%), longest hole 2 | 5 of 5 |
| binance / kraken (crypto) | 6 | 1016 bars (binance, from 2024-02-14) and 724 (kraken, from 2024-12-02) | 0 missing, 0 holes | 6 of 6 |
| alphavantage (commodity) | 2 | 116 bars (CL), 0 bars (GC) | CL: 51 of 167 missing (30.5%) | 0 of 2 |

**The densest data in the file is crypto, the sparsest and most broken is commodities** —
and the two the desk actually holds positions in (nasdaq) sit in the middle with 3.2% of
sessions missing and a one-session hole.

## Three things that merit notice

**1. The 2026-11-23 session is the only stress signal in the file, and it is two sessions
old.** The record session is dated 2026-11-23 for SPY (4.71%), QQQ (7.00%), XLK (8.97%),
COMP (6.51%), NDX (6.86%) and NVDA (31.48%) — a market-wide repricing ordered by beta, which
is the signature of liquidity drying up in the most liquid instruments the office follows.
`maxMovePct` is a magnitude with no direction recorded, so the file cannot say sell-off or
rally; but it does say the shock was simultaneous and beta-ordered across five ETFs and two
indices, which is what a liquidity event looks like in daily data. **It is in the past: the
series end on 2026-11-25 and the shock is two sessions back.** Nothing in the file suggests a
new one since.

**2. The crypto tail is a day short, and crypto trades 24/7.** The binance and kraken series
end on 2026-11-25, `ageDays` 2 — a two-session gap in a market that never closes, while
every other provider's series is either current to 11-25 (a US holiday, so expected) or one
session fresher (FX, 11-26). **The office's last crypto price may therefore be materially
stale against the live market, and with no spread, volume or intraday field there is no way
to size the gap.** The exposure is contained today — the book holds no crypto — but one of
the five promoted rules is crypto (`XMRUSD-mean_reversion-entry2-period30`), and XMRUSD
leads the five-session and one-session tables in the file at +13.60% and +1.50%, so this is
a live gap in the thesis lane, not a theoretical one.

**3. The FX feed is a reference rate, not a venue tape.** The five FX pairs come from
frankfurter: a daily reference-rate publisher with a two-session hole at weekends. Its
`last` is a fix, and the office trades it as if it were a price. That is a defensible
paper-trading choice and it is not a defect, but it means the office's FX marks carry no
information about the spread it would pay to cross, and nothing in the file would ever tell
it.

**4. The perp basis is the one direct cross-venue read the file allows.** BTCUSDT-PERP
trades 0.047% below BTCUSDT spot and ETHUSDT-PERP 0.051% below ETHUSDT, and the two agree
to a tenth of a point at every horizon. A basis that tight across two venues is consistent
with a liquid, arbitraged market and with nothing worse; but it is computed from daily
closes, so it cannot detect an intraday dislocation — the one thing a market maker would
most want to see.

## One-line clear report

**No liquidity change to report, and no liquidity measure to report one from: the market
file carries no volume, spread, depth or intraday field, so the office's liquidity picture
is made of proxies — a two-sessions-old market-wide repricing dated 2026-11-23, a crypto
tail two days short in a 24/7 market, a daily reference-rate feed standing in for FX, and a
5 bp perp basis.** The office holds no crypto and 69.51% of NAV in cash, so nothing on the
book is exposed to a gap it cannot see.

---

*Standing patrol by the orchestrator for board task `task_831klz` (owner `mm`). No file other
than this report was written; no order was placed; no limit was changed.*
