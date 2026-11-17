# Market data integrity — 2026-11-17

Source: `/home/stocks/state/business-market.json` (`date: 2026-11-17`, `generatedAt: 1794875569787`, 28 instruments, top-level `gaps: []`). The file records **no** per-instrument `integrity` or `stale` field; the verdict below is each instrument's own `tradable` + `reasons[]`, and the flag column is its `missingSessions` / `longestHole` / `ageDays`. No number here is computed — every value is as recorded.

## 1. Instrument inventory

| Symbol | Class | Bars | Last bar | Verdict | Gap / stale flag |
|---|---|---|---|---|---|
| AAPL | stocks | 295 | 2026-11-13 | tradable | missing 10, hole 1d, age 4d |
| MSFT | stocks | 295 | 2026-11-13 | tradable | missing 10, hole 1d, age 4d |
| NVDA | stocks | 295 | 2026-11-13 | tradable | missing 10, hole 1d, age 4d |
| AMZN | stocks | 295 | 2026-11-13 | tradable | missing 10, hole 1d, age 4d |
| GOOGL | stocks | 295 | 2026-11-13 | tradable | missing 10, hole 1d, age 4d |
| META | stocks | 295 | 2026-11-13 | tradable | missing 10, hole 1d, age 4d |
| JPM | stocks | 295 | 2026-11-13 | tradable | missing 10, hole 1d, age 4d |
| XOM | stocks | 295 | 2026-11-13 | tradable | missing 10, hole 1d, age 4d |
| SPY | etf | 295 | 2026-11-13 | tradable | missing 10, hole 1d, age 4d |
| QQQ | etf | 295 | 2026-11-13 | tradable | missing 10, hole 1d, age 4d |
| IWM | etf | 295 | 2026-11-13 | tradable | missing 10, hole 1d, age 4d |
| XLK | etf | 295 | 2026-11-13 | tradable | missing 10, hole 1d, age 4d |
| XLE | etf | 295 | 2026-11-13 | tradable | missing 10, hole 1d, age 4d |
| GLD | etf | 295 | 2026-11-13 | tradable | missing 10, hole 1d, age 4d |
| COMP | index | 295 | 2026-11-13 | tradable | missing 10, hole 1d, age 4d |
| NDX | index | 295 | 2026-11-13 | tradable | missing 10, hole 1d, age 4d |
| EURUSD | fx | 300 | 2026-11-16 | tradable | missing 6, hole 2d, age 1d |
| JPYUSD | fx | 300 | 2026-11-16 | tradable | missing 6, hole 2d, age 1d |
| GBPUSD | fx | 300 | 2026-11-16 | tradable | missing 6, hole 2d, age 1d |
| SGDUSD | fx | 300 | 2026-11-16 | tradable | missing 6, hole 2d, age 1d |
| AUDUSD | fx | 300 | 2026-11-16 | tradable | missing 6, hole 2d, age 1d |
| BTCUSDT | crypto | 1006 | 2026-11-15 | tradable | missing 0, hole 0d, age 2d |
| ETHUSDT | crypto | 1006 | 2026-11-15 | tradable | missing 0, hole 0d, age 2d |
| SOLUSDT | crypto | 1006 | 2026-11-15 | tradable | missing 0, hole 0d, age 2d |
| BTCUSDT-PERP | crypto | 1006 | 2026-11-15 | tradable | missing 0, hole 0d, age 2d |
| ETHUSDT-PERP | crypto | 1006 | 2026-11-15 | tradable | missing 0, hole 0d, age 2d |
| CL | commodity | 109 | 2026-11-16 | **NOT TRADABLE** | missing 49 (31.0%), hole 3d, age 1d |
| GC | not recorded (market: futures) | 0 | not recorded | **NOT TRADABLE** | no cached series; missing/hole/age not recorded |

Observation only: equities/ETFs/indices stop at 2026-11-13 (`ageDays: 4`) while FX and CL are at `ageDays: 1` and crypto at `2`; the file records no staleness threshold and `reasons[]` is empty for all 26, so this is not counted as a flag.

## 2. Instruments not usable today

- **CL** (futures, alphavantage) — `tradable: false`, `reasons: ["31.0% of expected sessions missing"]`, `missingSessions: 49` against `bars: 109`, `longestHole: 3`, series 2026-06-12 → 2026-11-16. Persistent provider-side coverage failure, unchanged in kind from the previous patrol.
- **GC** (futures, alphavantage) — `tradable: false`, `reasons: ["no cached series"]`, `bars: 0`; no `from`, `to`, `ageDays`, `missingSessions` or `assetClass` recorded. There is nothing to trade and nothing to test.
- All other 26 instruments: `tradable: true`, `reasons: []`, no flag raised by the file.

## 3. Changes since the last check

Baseline `standing-data-2026-11-16-0159.md` (28 instruments, `gaps=[]`, untradable: CL + GC):

- **CL:** `missingSessions` 47 → 49, `bars` 106 → 109, recorded reason 30.3% → 31.0%, `ageDays` 3 → 1, `last` 99.67 → 100.985. Verdict unchanged: still not tradable.
- **GC:** unchanged — still `bars: 0` / `no cached series`, still not tradable.
- **No other verdict moved:** the same 26 instruments were tradable on 11-16 and today.
- Against `data-integrity-2026-11-13.md` (27 instruments): GC is a new addition, and XAUUSD — present and tradable there — is no longer in the file at all; CL's `assetClass` changed `crypto` → `commodity`; top-level `gaps[]` is now empty where the 11-13 check cited a provider-key note inside it.

Today's patrol note disagrees with the state file; the state file is treated as authoritative:

- `standing-data-2026-11-17.txt` records CL `missingSessions: 47` / `30.5%`; the file records 49 / `31.0%` (and `longestHole: 3` in both).
- The note's "All other instruments" line lists only the 16 equities/ETFs/indices, claims "missingSessions: 10 each" for them and "All tradable". The file gives those 16 `missingSessions: 10` (correct) but the note omits all 5 FX (actual missing 6), all 5 crypto (actual missing 0) and GC entirely. **One of the omitted instruments is untradable**, so the note reports 1 broken instrument where the file has 2.
- `standing-data-2026-11-17.txt` is byte-identical to `standing-data-2026-11-16.txt` except the date line — today's note was carried forward from yesterday, not regenerated from today's state.

## 4. Exact effect on the desk

- **28 instruments: 26 usable, 2 unusable.** CL and GC cannot be priced, signalled, traded or used as evidence today.
- **No live exposure is stranded.** Today's book (`positions-2026-11-17.md`) holds AAPL and XOM only; no position, promoted strategy or open order references CL or GC.
- **CL is not idle.** `validation-2026-11-17.md` validates `CL-mean_reversion-entry1-period10` on 109 bars, 2026-06-12 → 2026-11-16 — the same series the state marks untradable at 31.0% missing. Its verdict is FAIL on the sharpe floor (0.8159741006736888 against 1.0), so nothing was promoted and no capital was committed; but the validation report records nothing about the series' integrity, so the 31.0% reason string is the only place the incompleteness is visible.
- **GC cannot be validated at all** — 0 bars means no candidate, no signal and no backtest can exist for it today.

## 5. Verdict

Verdict: FAIL — 2 of 28 instruments are untradable (CL at 31.0% of expected sessions missing, GC with no cached series), so any CL or GC signal is unvalidatable, and today's patrol note carries yesterday's figures and understates the untradable count as 1 instead of 2.
