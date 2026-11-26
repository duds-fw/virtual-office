# Standing liquidity patrol — 2026-11-27 03:45

Lane: Monitoring · Task: task_eum463 · Owner: mm
Sources: `/home/stocks/state/business-market.json` (date 2026-11-27, `generatedAt`
1795722195784 = 2026-11-26T19:43:15Z) and `/home/stocks/state/business-snapshot.json`
(`generatedAt` 1795722195796). Volume and range figures from `node market-data.js bars`.

**UNCHANGED — and the same standing measurement gap: there is still no `bid`, `ask`, `spread`
or `depth` field anywhere in the office's state, so spread and depth remain UNMEASURABLE,
not "passed".** That is the fifth consecutive patrol to report the same absence. What the
office *can* see — coverage, exclusions, turnover and cash cover — is unchanged.

## Market

- Instruments **29**, tradable **26**
- Excluded, with the reason on record and unchanged since the previous patrol:
  - `NVDA` (nasdaq, equities) — *"move of 31.5% on 2026-11-23 is beyond what a stocks can do"*
  - `CL` (alphavantage, futures) — *"30.5% of expected sessions missing"* (116 bars, 51 missing)
  - `GC` (alphavantage, futures) — *"no cached series"* (0 bars, no end date)
- `gaps`: **empty `[]`** — 5th consecutive patrol, the same thread as owner decision
  `dec_s4umv`. Whatever the array is for, it is not reporting the three exclusions.
- Every bar series is unchanged from the previous patrol: nasdaq 303 bars to 2026-11-25
  (ageDays 2, longestHole 1), FX 308 bars to 2026-11-26 (ageDays 1, 6 missing, hole 2),
  binance 1,016 bars and kraken 724 bars with **0 missing sessions**.

## Liquidity proxies that do exist

Daily bars only, so the honest liquidity read is *how much traded and how wide the day was*.
Last bar against the 20-bar average, and the last bar's intraday range:

| Symbol | Last bar volume | 20-bar average | Ratio | Last-bar range | Bar date |
|---|---:|---:|---:|---:|---|
| AAPL | 54,285,260 | 50,615,474 | 1.07x | 3.27% | 2026-11-25 |
| GLD | 17,062,100 | 10,808,060 | **1.58x** | 4.50% | 2026-11-25 |
| IWM | 33,322,280 | 27,583,761 | 1.21x | 3.32% | 2026-11-25 |
| XMRUSD | 12,094.24 | 10,566.07 | 1.14x | **5.92%** | 2026-11-25 |

Unchanged from the previous patrol: GLD is the busiest of the office's own names at 1.58x
its own 20-day average volume, and no leg printed a range thin enough to be a liquidity
alarm. None of this is evidence about spread, because spread is not recorded.

## Cash and balance-sheet liquidity

- NAV **933,129.87 IDR** · cash **933,411.28 IDR** · gross **284,509.04 IDR** (30.49%)
- Cash covers gross exposure **3.28x**; cash exceeds NAV by 281.41 IDR (the book's total net
  loss)
- **4 of 6** position slots free; gross headroom **648,620.82 IDR** (69.51% of NAV)
- One more maximum-size position (20% of NAV = 186,625.97 IDR) is fundable from cash with
  no borrowing. There is no margin in this account, so liquidity risk here means *fill* risk,
  not *funding* risk.

## The cost model is thinner than the trades look

The office's simulated fills assume the **whole order fills at the last close**, and the only
cost charged is the fee: **20 bps** of notional, which is exactly what the book shows
(6,919.48 IDR on 3,459,740.28 IDR of notional = 0.20%). Against that:

- a single day's intraday range on the office's own legs is **3.3% to 5.9%**, i.e. **17x to
  30x** the entire round-trip cost the model charges;
- the largest position on record was **152,374.02 IDR = 15.51% of NAV**, so a 4.5% adverse
  move on GLD (its last-bar range) is roughly **22x** the modelled cost of entering it.

The office is therefore **structurally optimistic about execution**: it prices entry at a close
it could not have hit for the whole size, and charges 0.2% for the privilege. That is a
property of the simulator, not a breach of any limit, and it is recorded here so that nobody
reads a "clean" fill rate as evidence of a liquid book.

## One-line report

UNCHANGED — 26 of 29 instruments tradable with the same three exclusions, `gaps` empty for the
fifth patrol running, turnover steady and better than the office's own average on its own
legs (GLD 1.58x, IWM 1.21x, XMRUSD 1.14x, AAPL 1.07x) and 3.28x cash cover of gross exposure;
**spread and depth remain UNMEASURABLE** because no quote field exists anywhere in the state.
