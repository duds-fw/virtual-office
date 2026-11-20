# Standing Intelligence Refresh — 2026-11-21 00:27

## Verdict
**NORMAL.** Coverage is complete (`gaps: []`); the two untradable instruments are pre-existing standing exclusions, not a new degradation; candidate criteria and all 10 risk limits are unchanged. This is a patrol/refresh tick only — no order placed, nothing promoted. The only change since the last report is a ~10-minute timestamp re-stamp; account, order, fill and position figures are byte-identical.

Sources: market `date 2026-11-20`, `generatedAt 1795192030723`; candidates `date 2026-11-20`, `generatedAt 1795177064516` (unchanged); snapshot `date 2026-11-20`, `generatedAt 1795192030742`. All three sources still carry `date 2026-11-20`; this report is dated 2026-11-21 00:27 UTC+8 because the desk runs after local midnight while the sources' `date` field reflects the market date.

## Instrument coverage
- Total instruments **28**; tradable **26**; untradable **2** (CL, GC).
- `gaps: []` — no coverage gaps this refresh. Verdict NORMAL, not DEGRADED.
- No live quote, spread, depth or volume is available in this snapshot; liquidity is assessed by bar-continuity proxy only.

## Data integrity — untradable instruments
| Symbol | Bars | Reason | Standing exclusion |
|---|---|---|---|
| CL | 112 | `30.4% of expected sessions missing` (49 missing sessions, longestHole 3) | Yes — pre-existing; not a new DEGRADED event |
| GC | 0 | `no cached series` | Yes — pre-existing; not a new DEGRADED event |

Both are `tradable: false` in the market catalogue and are excluded from the gap set, so neither is a new coverage failure.

## Worst returns — PER-INSTRUMENT MARKET RETURNS, NOT book P&L / strategy losses
- Worst 1d: **AMZN -3.87%** (`ret1d -0.038731605288713`).
- Worst 20d: **NVDA -31.21%** (`ret20d -0.31209650817586365`).

These are single-instrument market returns from the market snapshot, not realised/unrealised book P&L or strategy drawdowns.

## Standing positions (snapshot)
Three open positions (`account.openPositions: 3`), verified against the snapshot `positions` array. Values are current `valueIdr` (notional); P&L is `unrealisedPnlIdr`.

| Symbol | Market | Side | Units | Value (IDR) | Unrealised P&L (IDR) |
|---|---|---|---|---|---|
| AAPL | equities | buy | 0.02179093985297899 | 138959.1631907396 | -1888.2163172140265 |
| GLD | etfs | sell | 0.022847996072243058 | 139846.23175833176 | 0 |
| IWM | etfs | buy | 0.02898414701193864 | 139846.23175833176 | 0 |

Gross exposure 418651.6267074031 IDR and net exposure 138959.1631907396 IDR reconcile to these three positions; AAPL is the only position carrying unrealised P&L this refresh.

## Candidate shortlist
Menu **41**; evaluated **1107**; **40** entries; **4** pass all five checks. Criteria unchanged, none loosened: `minSharpe 1`, `maxDrawdown 0.25`, `minTrades 30`, `minOutOfSampleTrades 10`, `requireOutOfSampleSharpe 0.5`.

| id | Sharpe | Max DD | Trades | OOS Sharpe | OOS trades |
|---|---|---|---|---|---|
| AAPL-trend-fast10-slow20 | 1.1109 | 0.1237 | 40 | 1.5159 | 11 |
| IWM-mean_reversion-entry1-5-period10 | 1.6209 | 0.0437 | 68 | 1.2007 | 21 |
| GLD-momentum-lookback30-threshold0 | 1.3937 | 0.1387 | 95 | 0.5500 | 24 |
| XOM-trend-fast10-slow30 | 1.1611 | 0.2266 | 35 | 0.5469 | 14 |

OOS figures are read from `metrics.outOfSample.{sharpe,trades}`; the top-level `metrics.outOfSampleSharpe`/`metrics.outOfSampleTrades` fields are null and are not used.

Validation state: all four passing entries clear the five binary checks (`.passes == true`). Strongest in book is **IWM** — in-sample Sharpe **1.6209** on **68** trades, OOS **1.2007** on **21** trades. The best unpromoted candidate is **CL**-mean_reversion-entry1-5-period10 (in-sample Sharpe **2.3930**, OOS **2.8086**), but it fails the trade floors (**22** in-sample trades < 30; **6** OOS trades < 10), `.passes == false`, and CL is outside the tradable universe regardless.

## Risk limits — all 10 UNCHANGED
All ten `risk.limits` are unchanged this refresh; none loosened: `maxPositionPct`, `maxGrossExposurePct`, `maxLeverage`, `maxDrawdownPct`, `maxDailyLossPct`, `maxOpenPositions`, `maxDailyTrades`, `minNotionalIdr`, `maxOrderNotionalPct`, `killSwitchFile`.

## Promoted strategies (snapshot)
4 promoted; current `promotedAt` (epoch ms, read fresh):
- XOM trend 10/30 — `1795192030547` (re-stamped this tick)
- IWM Mean Reversion Entry1-5 period10 — `1795192030539` (re-stamped this tick)
- AAPL 10/20 trend — `1795192030534` (re-stamped this tick)
- GLD 30-Day Momentum (threshold 0) — `1795154863611` (retained)

These timestamps refresh on each desk run; the three re-stamps are re-validations of existing promotions, not new promotions. GLD was retained from the prior run. No new promotion is claimed in this refresh pending validation.

## What changed since the last report
The one thing that changed is the **timestamp re-stamp** — nothing in the book moved. Snapshot `generatedAt` advanced from `1795191430773` to `1795192030742` and market `generatedAt` from `1795191430753` to `1795192030723` (~10 minutes later). Account, order, fill and position figures are byte-identical to the prior tick; candidates `generatedAt` is unchanged at `1795177064516`. No new orders were placed and nothing was promoted — the re-stamped `promotedAt` values above are re-validations of already-promoted strategies, not new promotions.

## Scope and boundaries
Patrol and refresh only: no order placed and nothing promoted. Live trading **OFF**, real capital **OFF**, external publishing **OFF**. This report is editorial/intelligence only; it is not an offer of, and the operator is not a licensed broker, investment adviser or fund manager.

**Final verdict: NORMAL** — coverage complete (`gaps: []`), criteria and all 10 risk limits unchanged; the sole change is a ~10-minute timestamp re-stamp; patrol/refresh tick only, no order placed, nothing promoted.
