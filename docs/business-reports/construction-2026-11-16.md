# Portfolio construction and strategy review — 2026-11-16

Task: task_74fdo8 (Thesis). Sources: `business-snapshot.json` (strategies, book,
desk decisions) and `business-candidates.json` (measured shortlist, 40
candidates evaluated today, menu size 41).

## What is running and why

Four strategies are promoted — each into simulated trading only, each passing
every measured criterion (Sharpe ≥ 1.0, sufficient trades, out-of-sample pass):

| Strategy | Type | Sharpe | Trades | Why it is running |
|---|---|---|---|---|
| IWM-mean_reversion-entry1-5-period10 | mean reversion | 1.65 | 67 | Strongest measured rule in the registry |
| JPM-mean_reversion-entry1-5-period10 | mean reversion | 1.00 | 64 | Passes all criteria — **exactly at the 1.00 floor** |
| AAPL-trend-fast10-slow20 | trend | 1.21 | 40 | Passes all criteria; holding AAPL |
| XOM-trend-fast30-slow40 | trend | 1.23 | 30 | Passes all criteria; holding XOM |

Book today: NAV 938,369 IDR · cash 655,927 (69.9%) · gross 282,442 (30.1%) ·
2 positions (AAPL 15.09%, XOM 15.00%) · drawdown 6.16% · trades 0/20. All four
desk decisions today were skips: IWM and JPM had no entry signal, AAPL and XOM
are already at target.

## What the book should hold next

1. **Hold AAPL and XOM.** Both are at their 15% targets behind promoted
   strategies; no reason to cut either (each is a passing rule, positions are
   within every limit).
2. **Enter IWM and JPM on their signals.** Both are promoted and flat — the
   next risk the book should take is an IWM or JPM mean-reversion entry, sized
   from NAV at 15% by the desk, through the risk engine as always.
3. **Keep ~70% cash until signals fire.** Cash is the reserve that lets the
   promoted rules act; there is no reason to pre-empt them.
4. **Only then consider CL.** See below — after it is registered, validated and
   promoted, never before.

## What should be retired and why

**Nothing this week. No verdict file was written.**

- All four promoted rules pass every measured criterion; none fails its rule
  and none's risk has stopped fitting (worst book drawdown 6.16% against a 25%
  limit).
- The eight research strategies (XLE-trend-fast10-slow20, XLE-trend-fast10-slow30,
  XOM-trend-fast10-slow30, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40,
  GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20,
  JPM-mean_reversion-entry1-period30) are already demoted by the desk's
  remeasurement and hold no risk — their positions were force-closed on
  2026-11-13. Retirement is for a rule that no longer holds or risk that no
  longer fits; a week of demotion is not that evidence, and demotion already
  removed the exposure.
- **Watch item:** JPM-mean_reversion-entry1-5-period10 sits exactly at the 1.00
  Sharpe promotion floor. If the next evaluation drops it below 1.00, demote it
  back to research; do not retire it for one failing window.

## What the office should research next week

1. **CL-mean_reversion-entry1-period10** — the only measured candidate that
   passes all criteria but is not in the registry (Sharpe 1.05, 43 trades).
   Next steps in order: register → evaluate → independent validation → promote
   to simulated trading. It is a crude-futures rule, the first in its
   instrument family, so it adds diversification rather than duplicating the
   equity/ETF book.
2. **Near-miss CL variants** — CL-mean_reversion-entry1-5-period10 measures
   Sharpe 2.61 but fails the trade-count and out-of-sample-trades checks.
   Collect more bars rather than promoting on headline Sharpe.
3. **Re-run the candidate sweep on refreshed bars** (last evaluated
   2026-11-16 03:43 UTC) and re-check the four promoted rules against the
   shortlist — promotion is not permanent.
4. **Demoted research rules:** re-measure next week; retire any rule still
   failing after two evaluation windows, with the verdict file as specified.

## Checks run

Deliverable only (no desk, risk or strategy code touched), so no business check
was required; `node tools/business_test.js` was run in this tick for the
companion risk-model review: **156 passed, 0 failed**.
