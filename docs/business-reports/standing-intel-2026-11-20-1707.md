# Standing Intelligence Refresh — 2026-11-20 17:07

**VERDICT: NORMAL overall — the only degradation is data integrity on CL and GC (both untradable); market coverage is otherwise complete (`gaps: []`).** Large negative figures in §3 are per-instrument market returns, not book P&L, not account drawdown, and not office losses.

**Sources (sole authority):** `/home/stocks/state/business-market.json` (date `2026-11-20`, `generatedAt` 1795165630814) · `/home/stocks/state/business-snapshot.json` (date `2026-11-20`, `generatedAt` 1795165630837) · `/home/stocks/state/business-candidates.json` (date `2026-11-20`, `generatedAt` 1795154863576).

## 1. Market coverage
- Total instruments: **28**
- Tradable: **26** · Untradable: **2** (CL, GC)
- Gaps: **`[]`** — empty; no coverage gaps flagged.

## 2. Data-integrity verdict — every untradable instrument
- **CL** (futures / commodity, alphavantage): **untradable**. 112 bars, `from` 2026-06-12, `to` 2026-11-19, `missingSessions` 49, `longestHole` 3. Reason (verbatim): `"30.4% of expected sessions missing"`.
- **GC** (futures, alphavantage): **untradable**. 0 bars. Reason (verbatim): `"no cached series"`.

All other 26 instruments carry `tradable: true` and `reasons: []`.

## 3. PER-INSTRUMENT MARKET RETURNS — NOT book P&L
- Worst 1-day return: **AMZN −3.87%** (`ret1d` −0.038731605288713).
- Worst 20-day return: **NVDA −31.21%** (`ret20d` −0.31209650817586365).

These are market price returns of individual instruments over the stated windows. They are **not** the book's realised/unrealised P&L, not account drawdown, and not office losses. Snapshot account figures (`realizedPnl` −59,725.28 IDR, `drawdownPct` 6.83%) are separate and are not derived from these returns.

## 4. Promoted strategies (current `status: "promoted"` in snapshot)
| ID | `promotedAt` (epoch ms) |
|---|---|
| XOM-trend-fast10-slow30 | 1795165630537 |
| GLD-momentum-lookback30-threshold0 | 1795154863611 |
| IWM-mean_reversion-entry1-5-period10 | 1795165630527 |
| AAPL-trend-fast10-slow20 | 1795165630520 |

4 promoted. XOM and GLD retain a prior `demotedAt` but current status is `promoted`; promotedAt values above are the current ones from source.

## 5. Candidate shortlist summary (`business-candidates.json`)
- `menuSize` 41, `evaluated` 1107, 40 candidate entries in file; **4 pass** all five checks.
- Criteria (verbatim): `minSharpe` 1, `maxDrawdown` 0.25, `minTrades` 30, `minOutOfSampleTrades` 10, `requireOutOfSampleSharpe` 0.5.
- Passing IDs = promoted set:
  - AAPL-trend-fast10-slow20 — sharpe 1.11, OOS sharpe 1.52, 40/11 trades, maxDD 12.4%
  - IWM-mean_reversion-entry1-5-period10 — sharpe 1.62, OOS sharpe 1.20, 68/21 trades, maxDD 4.4%
  - GLD-momentum-lookback30-threshold0 — sharpe 1.39, OOS sharpe 0.55, 95/24 trades, maxDD 13.9%
  - XOM-trend-fast10-slow30 — sharpe 1.16, OOS sharpe 0.55, 35/14 trades, maxDD 22.7%
