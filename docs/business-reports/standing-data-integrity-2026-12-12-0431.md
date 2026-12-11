# Data-Integrity Patrol — 2026-12-12 04:31

**Task:** task_cqlfqi (Standing data-integrity patrol) | **Owner:** da (Quantitative Research / Data)
**Produced by:** orchestrator (direct — the delegation to the role's delegate was cancelled and returned no artifact; the facts below are read from the same files the brief named)
**State read:** `/home/stocks/state` — the office's live state, named by `site.json` `stateDir` and by the running service. Every figure below is read from that directory, not from a scratch state.
**Business date:** 2026-12-12 (office clock, Asia/Jakarta).
**Market file date:** 2026-12-12 | **Market file generated:** 2026-12-11T21:33:55.914Z
**Capital:** 1,000,000 IDR, SIMULATED. This office is not a licensed broker, investment adviser or fund manager.

## 1. Rules applied

Read from `business-config.js:223-250` (`DATA_INTEGRITY`), the authority for what counts as broken data:

| Rule | Value | Meaning as written in the config |
|---|---:|---|
| `maxAgeDays` | 5 | a series that ends more than this many days ago is stale |
| `maxFlatSessions` | 10 | a price that has not moved for this many sessions is stuck |
| `maxHoleSessions` | 5 | a stretch of missing sessions longer than this is a hole, not a holiday |
| `maxMissingPct` | 0.1 | more than this share of expected sessions missing is a hole |
| `maxSessionMove.stocks / etf / index` | 0.3 | largest one-session move an asset class can plausibly make |
| `maxSessionMove.fx` | 0.05 | " |
| `maxSessionMove.crypto` | 0.5 | " |
| `maxSessionMove.commodity` | 0.2 | " |
| `corroboration` | volume ≥ 2× trailing 60-session median, close inside the session range | a move past the ceiling is allowed only when corroborated (owner decision `dec_ielai`) |

The config is explicit that a big but real move is **not** broken data: an earnings gap is the market working, and treating it as corruption would silence exactly the instruments the owner most wants traded.

## 2. Universe — 29 instruments, 27 tradable, 2 excluded

**US Equities (8) — provider nasdaq, to 2026-12-10, 313 bars from 2025-09-15, 11 missing sessions, longest hole 1**

| Symbol | Last | 1d | 5d | 20d | Verdict |
|---|---:|---:|---:|---:|---|
| AAPL | 341.43 | −3.08% | −1.56% | — | tradable |
| MSFT | 441.60 | −3.56% | −5.46% | — | tradable |
| NVDA | 125.57 | −5.46% | −16.60% | — | tradable |
| AMZN | 249.89 | −2.97% | −3.44% | — | tradable |
| GOOGL | 271.98 | −3.74% | −6.76% | — | tradable |
| META | 649.34 | −0.28% | +3.48% | — | tradable |
| JPM | 303.18 | −3.04% | −5.25% | — | tradable |
| XOM | 161.01 | −1.41% | −1.32% | — | tradable |

**US ETFs (6) — nasdaq, to 2026-12-10, 313 bars, 11 missing, longest hole 1**

| Symbol | Last | 1d | 5d | 20d | Verdict |
|---|---:|---:|---:|---:|---|
| SPY | 703.50 | −2.93% | −4.83% | — | tradable |
| QQQ | 632.60 | −3.23% | −5.89% | — | tradable |
| IWM | 264.13 | −3.05% | −4.55% | −6.70% | tradable |
| XLK | 154.20 | −4.15% | −7.71% | — | tradable |
| XLE | 61.79 | −1.64% | −1.66% | — | tradable |
| GLD | 338.14 | −4.13% | −1.37% | −7.40% | tradable |

**Equity Indices (2) — nasdaq, to 2026-12-10**

| Symbol | Last | 1d | 5d | 20d | Verdict |
|---|---:|---:|---:|---:|---|
| COMP | 23,334.34 | −3.03% | −5.81% | −8.37% | tradable |
| NDX | 25,980.12 | −3.25% | −5.91% | — | tradable |

**Foreign Exchange (5) — frankfurter, to 2026-12-11, 319 bars, 6 missing, longest hole 2**

| Symbol | Last | 1d | 5d | 20d | Verdict |
|---|---:|---:|---:|---:|---|
| EURUSD | 1.082 | −0.32% | +0.18% | — | tradable |
| JPYUSD | 0.0062034 | −0.003% | −0.10% | — | tradable |
| GBPUSD | 1.2957 | −0.43% | +0.62% | — | tradable |
| SGDUSD | 0.77153 | −0.24% | +0.18% | — | tradable |
| AUDUSD | 0.65334 | −0.77% | −0.53% | — | tradable |

**Digital assets (3) — binance, to 2026-12-10, 1,031 bars from 2024-02-14, 0 missing**

| Symbol | Last | 1d | 5d | 20d | Verdict |
|---|---:|---:|---:|---:|---|
| BTCUSDT | 46,920.25 | −6.97% | +8.92% | −15.81% | tradable |
| ETHUSDT | 1,449.36 | −4.03% | +8.99% | — | tradable |
| SOLUSDT | 57.99 | −7.01% | +2.40% | — | tradable |

**Monero (1) — kraken, to 2026-12-10, 739 bars from 2024-12-02, 0 missing**

| Symbol | Last | 1d | 5d | 20d | Verdict |
|---|---:|---:|---:|---:|---|
| XMRUSD | 343.36 | −3.72% | +38.84% | −24.58% | tradable |

**Futures (3) — alphavantage / binance_perp**

| Symbol | Provider | Bars | From → To | Last | Missing | Longest hole | Verdict |
|---|---|---:|---|---:|---:|---:|---|
| BTCUSDT-PERP | binance_perp | 1,031 | 2024-02-14 → 2026-12-10 | 46,903.50 | 0 | 0 | tradable |
| ETHUSDT-PERP | binance_perp | 1,031 | 2024-02-14 → 2026-12-10 | 1,448.67 | 0 | 0 | tradable |
| CL | alphavantage | 126 | 2026-06-12 → 2026-12-10 | 98.18 | 56 | 3 | **NOT tradable** |
| GC | alphavantage | 0 | — | — | — | — | **NOT tradable** |

## 3. Excluded instruments — both reasons quoted exactly

**CL (WTI crude futures, alphavantage)** — reasons: `["30.8% of expected sessions missing"]`
- 126 bars from 2026-06-12 to 2026-12-10, 56 missing sessions, longest hole 3 sessions.
- This exceeds `maxMissingPct` (0.1): **30.8% of expected sessions missing against a 10% ceiling**. The longest hole of 3 is inside `maxHoleSessions` (5), so the disqualifier is the share of missing sessions, not the hole length. The series is also short — 126 bars, and the desk requires `minBars: 80`, so it clears that floor but not the integrity rule.
- **Consequence: CL may not be traded.** Any rule on CL is refused by the desk with `data integrity: 30.8% of expected sessions missing`.

**GC (gold futures, alphavantage)** — reasons: `["no cached series"]`
- 0 bars, no `from`/`to`, no last price, no asset class recorded. The provider has returned nothing for this symbol.
- **Consequence: GC may not be traded**, and there is no price to value it with.

**Neither exclusion is a market judgement.** A missing session and an empty series are data defects; both are recorded as such and both refuse the instrument rather than trading it on assumption.

## 4. Gaps

The market file's top-level `gaps` array is **empty**. Empty means no missing-session gap was detected by the gap detector. The two exclusions above are carried per instrument in `reasons`, not in `gaps` — the two lists are separate, and the `gaps` array is not a summary of the exclusions.

## 5. Freshness

| Market family | Series ends | Age at refresh | Assessment |
|---|---|---:|---|
| US equities / ETFs / indices | 2026-12-10 | 2 days (office) | One session behind the last completed US session. The office's last market refresh ran at **2026-12-11T21:14:44Z** — after the 21:00Z US close — so the Friday 2026-12-11 bar was not yet present in the feed at that time. `ageDays` = 2, inside `maxAgeDays` = 5. Not stale by the rule. |
| FX | 2026-12-11 | 1 day | Current to the last completed session. |
| Crypto / Monero | 2026-12-10 | 2 days | 24×7 markets; the 2026-12-11 bar is not yet in the cache. Inside `maxAgeDays` = 5. |
| CL | 2026-12-10 | 2 days | Excluded on missing sessions, not on age. |

No series is at or beyond the 5-day staleness ceiling. No series carries a flat run at or above `maxFlatSessions` (10): the longest flat run observed is 1 session (JPM, XOM, SPY, XLK, XLE, GLD, EURUSD, GBPUSD, SGDUSD, AUDUSD, SOLUSDT).

**Session-move ceilings:** no instrument exceeds its class ceiling. The largest single-session move in the file is XMRUSD at 23.34% against a crypto ceiling of 50%; equities and ETFs peak at well under 30%. No move needed corroboration, so no corroboration was claimed.

## 6. Promoted-strategy exposure — every promoted rule sits on a verified series

| Promoted rule | Instrument | Series | Verdict | Exposed to a defect? |
|---|---|---|---|---|
| `GLD-momentum-lookback30-threshold0` | GLD | 313 bars to 2026-12-10, 11 missing, longest hole 1 | tradable | No |
| `GLD-momentum-lookback30-threshold0-02` | GLD | same series | tradable | No |
| `IWM-mean_reversion-entry1-5-period10` | IWM | 313 bars to 2026-12-10, 11 missing, longest hole 1 | tradable | No |
| `AAPL-trend-fast10-slow20` | AAPL | 313 bars to 2026-12-10, 11 missing, longest hole 1 | tradable | No |
| `XMRUSD-mean_reversion-entry2-period30` | XMRUSD | 739 bars to 2024-12-02→2026-12-10, 0 missing | tradable | No |

**No promoted strategy depends on an excluded instrument.** CL and GC are untraded by every rule, and no promoted rule references either.

## 7. Findings

1. **Two instruments excluded, both for data reasons, both named:** CL (30.8% of expected sessions missing, ceiling 10%) and GC (no cached series). 27 of 29 instruments are tradable.
2. **No promoted strategy is exposed to an exclusion.** All five promoted rules sit on verified series.
3. **The `gaps` array is empty** and no instrument is stale at or beyond the 5-day ceiling.
4. **Observation carried forward:** the US series ends one session behind the last completed US session because the refresh ran minutes after the close and the feed had not yet published the day's bar. That is feed latency, not corruption, and `ageDays` = 2 is well inside the rule. It is named here so that a later patrol can tell the two apart.
5. **Two limits of the current design, unchanged by this patrol:** the per-instrument exclusion reason is free text with no rule id or timestamp attached, and the `gaps` array and the per-instrument `reasons` are separate lists, so a reader must check both to see the full set of untradable instruments.

## 8. Recommendation

Hold the universe as it is. Keep the daily integrity report covering every market family — the office's `ac_data` criterion is met by this report (US equities, US ETFs, equity indices, FX, digital assets, Monero and futures all appear above). Continue to report excluded instruments with their exact reason string, and record the reason rule id alongside it in a later cycle.
