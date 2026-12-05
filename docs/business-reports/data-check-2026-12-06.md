# Market data integrity check — 2026-12-06

Simulated capital only: live trading OFF, real capital OFF, external publishing OFF. The office is not a
licensed broker, adviser or fund manager. This report states the integrity verdict the office's own market
file carries. Nothing was fetched, configured, repaired or changed to produce it.

**Source (the only file read):** `/home/stocks/state/business-market.json` — file `date` 2026-12-06,
`generatedAt` 1796500699990, top-level `gaps: []`, 29 instrument rows.
**Today** = the file's own `date`, 2026-12-06 (a Sunday; the last session the file carries is Friday
2026-12-04).
**Rule applied (the office's):** the series is fresh · no hole of more than 5 sessions · no more than a
tenth of sessions missing · no stretch of 10 unchanged sessions · no one-session move beyond the
asset-class ceiling · a currency the office can value in rupiah · the series exists at all.

**Result: 27 of 29 instruments pass, 2 fail.**

## 1. Instruments that fail (`tradable: false`)

| Symbol | Market | Provider | Reason exactly as filed | May be traded today |
|---|---|---|---|---|
| CL | futures | alphavantage | `30.7% of expected sessions missing` | **No** |
| GC | futures | alphavantage | `no cached series` | **No** |

Nothing else in the file contradicts either refusal, and no field anywhere grants an exception, so both
stand as filed: neither CL nor GC may be traded today.

## 2. Measured numbers behind each failure

### CL — 30.7% of expected sessions missing

- bars 122 · from 2026-06-12 · to 2026-12-04 · last 99.08 · assetClass `commodity` · currency USD
- missingSessions 54 · longestHole 3 · longestFlatRun 0 · ageDays 2
- maxMovePct 0.04271948608137044 (at 2026-10-22) vs maxMoveLimitPct 0.2 — inside the commodity ceiling
- moveCorroboration null · ret1d 0.006296973390209182 · ret5d -0.006816359262229454 · ret20d 0.00395176816293441
- Expected sessions = bars + missingSessions = 122 + 54 = 176; 54 / 176 = 30.68%, consistent with the filed
  30.7%. The filed figure is arithmetically reproducible from the row.
- On the row's own numbers every other check passes: hole 3 ≤ 5, flat run 0 < 10, series 2 days old,
  move 4.27% < 20%, currency USD. **One** check fails: missing share 30.7% > the tenth.

### GC — no cached series

- bars 0 · market futures · provider alphavantage · currency USD
- The file does **not** carry for GC: assetClass, from, to, last, ret1d, ret5d, ret20d, maxMovePct,
  maxMoveAt, maxMoveLimitPct, moveCorroboration, missingSessions, longestHole, longestFlatRun, ageDays.
- Consequence: staleness, hole, missing share, flat run and move cannot be measured for GC from this
  file at all. The only measure present is `bars: 0`.

## 3. Verdict for every instrument that passes (`tradable: true`)

Missing share below is missingSessions / (bars + missingSessions) — expected = bars + missing, the
denominator the file's own filed percentage uses. `maxMovePct` is quoted as filed; the ceiling is the
row's own `maxMoveLimitPct`.

### Equities — nasdaq, assetClass `stocks`, currency USD, ceiling 0.3

| Symbol | bars | from → to | missing (share) | hole | flat | ageDays | maxMovePct | ccy |
|---|---|---|---|---|---|---|---|---|
| AAPL | 309 | 2025-09-15 → 2026-12-04 | 11 / 320 = 3.44% | 1 | 0 | 2 | 0.07353867378460244 | USD |
| MSFT | 309 | 2025-09-15 → 2026-12-04 | 11 / 320 = 3.44% | 1 | 0 | 2 | 0.15506734265376143 | USD |
| NVDA | 309 | 2025-09-15 → 2026-12-04 | 11 / 320 = 3.44% | 1 | 0 | 2 | 0.31482514140046214 | USD |
| AMZN | 309 | 2025-09-15 → 2026-12-04 | 11 / 320 = 3.44% | 1 | 0 | 2 | 0.1532059447983014 | USD |
| GOOGL | 309 | 2025-09-15 → 2026-12-04 | 11 / 320 = 3.44% | 1 | 0 | 2 | 0.12641201637477295 | USD |
| META | 309 | 2025-09-15 → 2026-12-04 | 11 / 320 = 3.44% | 1 | 0 | 2 | 0.11339842283139312 | USD |
| JPM | 309 | 2025-09-15 → 2026-12-04 | 11 / 320 = 3.44% | 1 | 1 | 2 | 0.046635576282478275 | USD |
| XOM | 309 | 2025-09-15 → 2026-12-04 | 11 / 320 = 3.44% | 1 | 1 | 2 | 0.052339974065778616 | USD |

### ETFs — nasdaq, assetClass `etf`, currency USD, ceiling 0.3

| Symbol | bars | from → to | missing (share) | hole | flat | ageDays | maxMovePct | ccy |
|---|---|---|---|---|---|---|---|---|
| SPY | 309 | 2025-09-15 → 2026-12-04 | 11 / 320 = 3.44% | 1 | 1 | 2 | 0.04708542932111737 | USD |
| QQQ | 309 | 2025-09-15 → 2026-12-04 | 11 / 320 = 3.44% | 1 | 0 | 2 | 0.0699810995151613 | USD |
| IWM | 309 | 2025-09-15 → 2026-12-04 | 11 / 320 = 3.44% | 1 | 0 | 2 | 0.045912259700020996 | USD |
| XLK | 309 | 2025-09-15 → 2026-12-04 | 11 / 320 = 3.44% | 1 | 1 | 2 | 0.08972552177706206 | USD |
| XLE | 309 | 2025-09-15 → 2026-12-04 | 11 / 320 = 3.44% | 1 | 1 | 2 | 0.047390521895620874 | USD |
| GLD | 309 | 2025-09-15 → 2026-12-04 | 11 / 320 = 3.44% | 1 | 1 | 2 | 0.10274248840492028 | USD |

### Indices — nasdaq, assetClass `index`, currency USD, ceiling 0.3

| Symbol | bars | from → to | missing (share) | hole | flat | ageDays | maxMovePct | ccy |
|---|---|---|---|---|---|---|---|---|
| COMP | 309 | 2025-09-15 → 2026-12-04 | 11 / 320 = 3.44% | 1 | 0 | 2 | 0.0650741696890007 | USD |
| NDX | 309 | 2025-09-15 → 2026-12-04 | 11 / 320 = 3.44% | 1 | 0 | 2 | 0.06860527276780748 | USD |

### FX — frankfurter, assetClass `fx`, currency USD, ceiling 0.05

| Symbol | bars | from → to | missing (share) | hole | flat | ageDays | maxMovePct | ccy |
|---|---|---|---|---|---|---|---|---|
| EURUSD | 314 | 2025-09-15 → 2026-12-04 | 6 / 320 = 1.88% | 2 | 1 | 2 | 0.012892619191831933 | USD |
| JPYUSD | 314 | 2025-09-15 → 2026-12-04 | 6 / 320 = 1.88% | 2 | 0 | 2 | 0.025621560068324056 | USD |
| GBPUSD | 314 | 2025-09-15 → 2026-12-04 | 6 / 320 = 1.88% | 2 | 1 | 2 | 0.017138542846357074 | USD |
| SGDUSD | 314 | 2025-09-15 → 2026-12-04 | 6 / 320 = 1.88% | 2 | 1 | 2 | 0.009288164334990467 | USD |
| AUDUSD | 314 | 2025-09-15 → 2026-12-04 | 6 / 320 = 1.88% | 2 | 1 | 2 | 0.0185412678913236 | USD |

### Crypto (spot) — binance / kraken, assetClass `crypto`, ceiling 0.5

| Symbol | bars | from → to | missing (share) | hole | flat | ageDays | maxMovePct | ccy |
|---|---|---|---|---|---|---|---|---|
| BTCUSDT | 1025 | 2024-02-14 → 2026-12-04 | 0 / 1025 = 0% | 0 | 0 | 2 | 0.14017431361060217 | USDT |
| ETHUSDT | 1025 | 2024-02-14 → 2026-12-04 | 0 / 1025 = 0% | 0 | 0 | 2 | 0.2188050422116823 | USDT |
| SOLUSDT | 1025 | 2024-02-14 → 2026-12-04 | 0 / 1025 = 0% | 0 | 1 | 2 | 0.2439788389252402 | USDT |
| XMRUSD | 733 | 2024-12-02 → 2026-12-04 | 0 / 733 = 0% | 0 | 0 | 2 | 0.2334296218487395 | USD |

### Futures (perp) — binance_perp, assetClass `crypto`, ceiling 0.5

| Symbol | bars | from → to | missing (share) | hole | flat | ageDays | maxMovePct | ccy |
|---|---|---|---|---|---|---|---|---|
| BTCUSDT-PERP | 1025 | 2024-02-14 → 2026-12-04 | 0 / 1025 = 0% | 0 | 0 | 2 | 0.14041106191907282 | USDT |
| ETHUSDT-PERP | 1025 | 2024-02-14 → 2026-12-04 | 0 / 1025 = 0% | 0 | 0 | 2 | 0.21898858651816977 | USDT |

What the 27 passing rows show in aggregate: missing share 11/320 = 3.44% (16 nasdaq rows), 6/320 = 1.88%
(5 fx rows), 0% (6 crypto/perp rows); longest hole 1 session (nasdaq), 2 (fx), 0 (crypto/perp) — every one
≤ 5; longest flat run 0 or 1 — every one below 10; ageDays 2 on all 27; currency USD on 22 rows and
USDT on 5. One passing row carries an exception and is examined in D6 below.

## 4. Data-integrity defects

**D1 — No rule id on any refusal.** Both refusals are free-text strings in the `reasons` array. The file
carries no `ruleId`, `code`, `errorCode` or `severity` key anywhere (a search of the file for those keys
returns no match), so neither refusal can be attributed to a named rule.

**D2 — The threshold each refusal was decided against is not recorded.** The only limits in the file are
the per-row `maxMoveLimitPct` (0.3 / 0.05 / 0.5 / 0.2). The limits behind CL's refusal — a tenth of
sessions missing — and behind the missing-series rule appear nowhere, so the CL refusal cannot be
checked against its own threshold from this file alone.

**D3 — The evaluated value is prose, not a field.** For CL the evaluated value (30.7%) exists only inside
the reason string; it is reproducible from the row (54 / (122 + 54) = 30.68%) but is not stored in a
structured field. For GC there is no evaluated value at all beyond `bars: 0`.

**D4 — No evaluation timestamp on any refusal.** The only timestamp is the file-level `generatedAt`
1796500699990 = 2026-12-05 19:58:20 UTC (2026-12-06 02:58:20 at UTC+7). No row carries its own
evaluation time, so a refusal cannot be tied to a particular refresh. The file carries no timezone, and
its `date` (2026-12-06) is one calendar day later than `generatedAt` in UTC — the two agree only under
UTC+7 or later.

**D5 — The row key set is not uniform: GC is a stub.** 28 of the 29 rows carry the same 22 keys (symbol,
market, provider, assetClass, currency, bars, from, to, last, ret1d, ret5d, ret20d, maxMovePct, maxMoveAt,
maxMoveLimitPct, moveCorroboration, missingSessions, longestHole, longestFlatRun, ageDays, tradable,
reasons). GC carries 7 of them — symbol, market, provider, currency, bars, tradable, reasons — and lacks
the other 15: assetClass, from, to, last, ret1d, ret5d, ret20d, maxMovePct, maxMoveAt, maxMoveLimitPct,
moveCorroboration, missingSessions, longestHole, longestFlatRun, ageDays.

**D6 — NVDA passes a move check it exceeds, and the exception carries no rule id.** NVDA's `maxMovePct` is
0.31482514140046214 at 2026-11-23 against its own `maxMoveLimitPct` 0.3, yet `tradable` is true and
`reasons` is empty. The only basis in the file is the `moveCorroboration` object: at 2026-11-23, pct
0.31482514140046214, volumeMultiple 6.57635073274502, volume 782593300, medianVolume 119001150, rangeOk
true. The office's rule as stated has no corroboration clause, and the file carries no rule id, threshold
or citation for it — so this single verdict cannot be reproduced from the stated rule plus the row's own
numbers, and it is the only such row (`moveCorroboration` is null on the other 27).

**D7 — Rupiah-valuability is asserted, not evidenced.** No row carries an FX rate to IDR, an IDR
valuation or a "valueable in rupiah" flag. 22 rows quote USD; 5 quote USDT (BTCUSDT, ETHUSDT, SOLUSDT,
BTCUSDT-PERP, ETHUSDT-PERP). For those 5 the file carries neither a peg reference nor a conversion rate,
so the currency criterion is unverifiable from this file.

**D8 — The top-level gap register is empty while the rows report absences.** `gaps` is `[]`, yet
`missingSessions` is non-zero on 22 of the 28 series-bearing rows: 11 on each of the 16 nasdaq rows, 6 on
each of the 5 fx rows and 54 on CL (0 on the 6 crypto/perp rows). The file contradicts itself between its
summary and its per-row measures: the gap list carries nothing about the absences its own rows quantify.

**D9 — No instrument with a series is stale; the one row where staleness cannot be checked is the row
already refused.** All 28 series-bearing rows end 2026-12-04 with ageDays 2 — the last session is 2 days
before the file's date, and 2026-12-06 is a Sunday with Friday 2026-12-04 the last session. GC carries
no `to` and no ageDays, so its freshness cannot be measured at all.

**D10 — Observation, not resolved: the 24/7 crypto series stop on the equity session date.** BTCUSDT,
ETHUSDT, SOLUSDT, BTCUSDT-PERP and ETHUSDT-PERP each carry 1025 bars over 2024-02-14 → 2026-12-04, which
is exactly 1025 calendar days inclusive, and XMRUSD carries 733 bars over 2024-12-02 → 2026-12-04,
exactly 733 calendar days inclusive — so the crypto series are calendar-daily and complete
(missingSessions 0, longestHole 0). They still end on 2026-12-04 with ageDays 2, the same date as the
equity series, leaving 2026-12-05 and 2026-12-06 absent from markets that trade those days. Hypothesis:
the crypto series are truncated to the equity session calendar. The check that would settle it: list the
cached daily bar timestamps for 2026-12-05 and 2026-12-06 for binance, kraken and binance_perp and
compare them with the equity session calendar.

**Scope note.** This report takes the verdict as filed and does not re-derive it; it does not read the
office's code, provider caches or configuration, so it cannot say whether the filed verdicts match the
code that produced them. Nothing was repaired, no limit was changed and no instrument was marked
tradable.

## 5. Closing line

**27 instruments may be traded today and 2 may not (CL and GC); a failed instrument must not be traded
today.**
