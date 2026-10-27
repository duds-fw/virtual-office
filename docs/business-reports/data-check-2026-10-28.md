# Market Data Integrity Check — 2026-10-28

**Task:** `task_hynsls` (Analysis, data_analyst)
**Date:** 2026-10-28 (business date)
**Series source:** cached daily bars under `state/market/*.json`
**Configuration changed:** none

## Methodology

`node market-data.js refresh` was run first (26 of 26 instruments refreshed
successfully; USD/IDR 18,139). Every enabled instrument (26) was then checked
against four criteria defined by the task. A single failure is recorded as a
FAIL and the instrument is excluded from today's tradable set.

1. **Stale last bar** — last bar date is older than the last closed session for
   its market family. Last available closed-session dates from the refreshed cache:
   US equities/ETFs/indices and FX: `2026-10-26`; crypto spot/perpetuals:
   `2026-10-27`.
2. **Gap > 5% between sessions** — any adjacent pair with an absolute
   close-to-close change or an absolute open-vs-previous-close change above
   5%. The worst such pair is reported.
3. **Flatlined price** — the same close for 10 or more consecutive sessions
   anywhere in the series.
4. **Currency mismatch** — the cached series' currency differs from the market
   spec's currency, or is not one of USD/USDT/IDR (the currencies the book
   can convert).

## Summary

- Instruments checked: 26
- **Passed: 11** (all FX, 2 of 2 indices, 3 of 6 ETFs, 1 of 8 equities)
- **Failed: 15** (all 5 crypto + spot futures, 5 equities, 3 ETFs, 2 equities already counted — see table)
- Stale failures: 0
- Flat-10-session failures: 0
- Currency mismatches: 0
- Gap > 5% failures: 15

No configuration or cached series was changed to make these pass.

## Full instrument table

| Symbol | Market | Last bar | Stale | Gap>5% | Flat10 | Currency | Verdict | Tradable today? |
|--------|--------|----------|-------|--------|--------|----------|---------|-----------------|
| AAPL | equities | 2026-10-26 | ok | 8.58% (2026-07-30→2026-07-31) | no | USD ok | FAIL | No |
| MSFT | equities | 2026-10-26 | ok | 15.51% (2026-07-29→2026-07-30) | no | USD ok | FAIL | No |
| NVDA | equities | 2026-10-26 | ok | 8.74% (2026-08-26→2026-08-27) | no | USD ok | FAIL | No |
| AMZN | equities | 2026-10-26 | ok | 15.32% (2026-07-30→2026-07-31) | no | USD ok | FAIL | No |
| GOOGL | equities | 2026-10-26 | ok | 9.96% (2026-04-29→2026-04-30) | no | USD ok | FAIL | No |
| META | equities | 2026-10-26 | ok | 11.34% (2026-09-18→2026-09-21) | no | USD ok | FAIL | No |
| JPM | equities | 2026-10-26 | ok | 4.66% | no | USD ok | PASS | Yes |
| XOM | equities | 2026-10-26 | ok | 6.34% (2026-04-07→2026-04-08) | no | USD ok | FAIL | No |
| SPY | etfs | 2026-10-26 | ok | 2.91% | no | USD ok | PASS | Yes |
| QQQ | etfs | 2026-10-26 | ok | 4.80% | no | USD ok | PASS | Yes |
| IWM | etfs | 2026-10-26 | ok | 3.59% | no | USD ok | PASS | Yes |
| XLK | etfs | 2026-10-26 | ok | 6.66% (2026-06-04→2026-06-05) | no | USD ok | FAIL | No |
| XLE | etfs | 2026-10-26 | ok | 5.78% (2026-04-07→2026-04-08) | no | USD ok | FAIL | No |
| GLD | etfs | 2026-10-26 | ok | 10.27% (2026-01-29→2026-01-30) | no | USD ok | FAIL | No |
| COMP | indices | 2026-10-26 | ok | 4.18% | no | USD ok | PASS | Yes |
| NDX | indices | 2026-10-26 | ok | 4.77% | no | USD ok | PASS | Yes |
| EURUSD | fx | 2026-10-26 | ok | 1.29% | no | USD ok | PASS | Yes |
| JPYUSD | fx | 2026-10-26 | ok | 2.56% | no | USD ok | PASS | Yes |
| GBPUSD | fx | 2026-10-26 | ok | 1.71% | no | USD ok | PASS | Yes |
| SGDUSD | fx | 2026-10-26 | ok | 0.93% | no | USD ok | PASS | Yes |
| AUDUSD | fx | 2026-10-26 | ok | 1.75% | no | USD ok | PASS | Yes |
| BTCUSDT | crypto | 2026-10-27 | ok | 14.02% (2026-02-04→2026-02-05) | no | USDT ok | FAIL | No |
| ETHUSDT | crypto | 2026-10-27 | ok | 21.88% (2025-05-07→2025-05-08) | no | USDT ok | FAIL | No |
| SOLUSDT | crypto | 2026-10-27 | ok | 24.40% (2025-03-01→2025-03-02) | no | USDT ok | FAIL | No |
| BTCUSDT-PERP | futures | 2026-10-27 | ok | 14.04% (2026-02-04→2026-02-05) | no | USDT ok | FAIL | No |
| ETHUSDT-PERP | futures | 2026-10-27 | ok | 21.90% (2025-05-07→2025-05-08) | no | USDT ok | FAIL | No |

## Failed instruments — detail

Each of the following failed the gap > 5% criterion on at least one adjacent
session pair in its 290-1000 bar history. Data is otherwise complete (fresh last
bar, no 10-session flatline, no currency mismatch), but the task's integrity
rule excludes them from today's trading. They may be reconsidered after the
offending sessions are reviewed or the provider is re-checked.

- **Crypto spot/futures (5):** BTCUSDT, ETHUSDT, SOLUSDT, BTCUSDT-PERP,
  ETHUSDT-PERP — worst gaps 14.02%, 21.88%, 24.40%, 14.04%, 21.90%.
- **Equities (6):** AAPL (8.58% open gap on 2026-07-30→07-31), MSFT (15.51%),
  NVDA (8.74%), AMZN (15.32%), GOOGL (9.96%), META (11.34%), XOM (6.34%).
  (JPM is the only equity passing at 4.66%.)
- **ETFs (3):** XLK (6.66%), XLE (5.78% open gap), GLD (10.27%).

## Passed instruments (tradable today, subject to risk limits)

FX: AUDUSD, EURUSD, GBPUSD, JPYUSD, SGDUSD.
Indices: COMP, NDX.
ETFs: IWM, QQQ, SPY.
Equity: JPM.

These 11 may be traded today provided a promoted strategy stands behind the
order and the risk engine approves it. The 15 failed instruments must not be
traded today.

## Conclusion

Refresh succeeded on all 26 instruments. No instrument is stale, flatlined for
10+ sessions, or currency-mismatched against its cash value. Fifteen instruments
are excluded today because their history contains at least one inter-session
price move above 5%. No configuration was changed and no data was overwritten
to alter any outcome.
