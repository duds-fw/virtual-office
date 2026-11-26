# Standing liquidity patrol — 2026-11-27 03:27

Lane: Market-making / liquidity · Task: task_080t94 · Owner: mm
Sources: `/home/stocks/state/business-market.json` (`generatedAt` 1795721530169 =
2026-11-26T19:32:10Z, date 2026-11-27) and `/home/stocks/state/business-snapshot.json`
(`generatedAt` 1795721530188), plus bars pulled with `node market-data.js bars <symbol> 21`.

## Verdict

**UNCHANGED — and one standing measurement gap that no patrol can close.** The market file
refreshed and every liquidity-observable the office *can* see is flat or better than the
baseline. But there is still **no `bid`, `ask`, `spread` or `depth` field anywhere in the
office's state** (grep over `/home/stocks/state/*.json` returns nothing). Every spread or
depth question therefore remains **unmeasurable**, not "passed". This is the fourth consecutive
patrol to report the same absence.

## Market

- Instruments **29**, tradable **26**
- Excluded, with the reason on record:
  - `NVDA` (nasdaq, equities) — *"move of 31.5% on 2026-11-23 is beyond what a stocks can do"*
  - `CL` (alphavantage, futures) — *"30.5% of expected sessions missing"* (116 bars, 51 missing)
  - `GC` (alphavantage, futures) — *"no cached series"* (0 bars, no end date)
- `gaps`: **empty `[]`** — 4th consecutive patrol, same thread as `dec_s4umv`
- Max-move limits in force: equities 30%, FX 5%, crypto 50%, CL 20%

## Liquidity proxies that do exist: turnover and intraday range

The office has daily bars only, so the honest liquidity read is *how much traded and how wide
the day was*. Last bar vs 20-bar average volume, and the last bar's intraday range:

| Symbol | Last bar volume | 20-bar avg volume | Ratio | Last-bar intraday range | Bar date |
|---|---:|---:|---:|---:|---|
| AAPL | 54,285,260 | 50,615,474 | 1.07x | 3.27% | 2026-11-25 |
| GLD | 17,062,100 | 10,808,060 | **1.58x** | 4.50% | 2026-11-25 |
| IWM | 33,322,280 | 27,583,761 | 1.21x | 3.32% | 2026-11-25 |
| XMRUSD | 12,094.24 | 10,566.07 | 1.14x | **5.92%** | 2026-11-25 |

Two of the office's own legs traded *above* their own 20-day average on the last bar — GLD at
1.58x is the standout — and none of the four printed a range thin enough to be a liquidity
alarm. Nothing here is evidence of a spread change, because spread is not recorded.

## Cash and balance-sheet liquidity

- NAV **933,129.87 IDR** · cash **933,411.28 IDR** · gross **284,509.04 IDR** (30.49%)
- Cash covers gross exposure **3.28x**; cash exceeds NAV by 281.41 IDR (the book's total net
  loss is −281.41 IDR)
- Open positions **2 of 6** allowed; gross headroom **648,620.82 IDR** (69.51% of NAV)
- Free cash for one more maximum-size position (20% of NAV = 186,625.97 IDR) is available
  without borrowing or a margin call — there is no margin in this account, so "liquidity risk"
  here means *fill risk*, not *funding risk*.

## The cost model is thinner than the trades look

The office's simulated fills assume the **whole order fills at the last close**, and the only
cost charged is the fee: **20 bps** of notional, which is exactly what the book shows
(6,919.48 IDR on 3,459,740.28 IDR of notional = 0.20%). Against that:

- a single day's intraday range on the office's own legs is **3.3% to 5.9%**, i.e. **17x to
  30x** the entire round-trip cost the model charges;
- the largest position on record was **152,374.02 IDR = 15.51% of NAV**, so a 4.5% adverse move
  on GLD (its last-bar range) is roughly **22x** the modelled cost of entering it.

The office is therefore **structurally optimistic about execution**: the simulation prices
entry at a close it could not have hit for the whole size, and charges 0.2% for the privilege.
This is a property of the simulator, not a breach of any limit, and it is stated here so that
nobody reads a "clean" fill rate as evidence of a liquid book.

## Market freshness (the material change since the 2026-11-26 16:10 patrol)

**The COMP/NDX one-session lag has closed.** All 16 nasdaq instruments (equities, ETFs and the
two indices) now carry **303 bars from 2025-09-15 to 2026-11-25**, `ageDays` 2, 10 missing
sessions, `longestHole` 1 — one session of lag instead of two. FX (frankfurter) runs to
2026-11-26 with `ageDays` 1. Crypto (binance, binance_perp) and XMRUSD (kraken) are complete
to 2026-11-25 with **0 missing sessions**.

## One-line report

UNCHANGED — 26 of 29 instruments tradable with the same three exclusions, `gaps` empty for the
4th patrol running, turnover *better* than baseline on the office's own legs (GLD 1.58x,
AAPL 1.07x, IWM 1.21x, XMRUSD 1.14x) and 3.28x cash cover of gross exposure; spread and depth
remain **unmeasurable** because no quote field exists in the state.
