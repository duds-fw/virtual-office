# Market data integrity check — 2026-11-27

**Source:** `state/business-market.json` (file `date` 2026-11-27, `generatedAt` 1795737129970)
**Instruments checked:** 29 (8 equities, 6 ETFs, 2 indices, 5 FX, 4 crypto spot, 2 crypto perps, 2 futures/commodity)
**Result: 26 tradable, 3 NOT tradable.** The file's own `gaps` entry is present and empty (`"gaps": []`).

The file was read successfully and every instrument carries a `tradable` verdict, so this is a
"checked and clear" result for 26 of 29 — not a "could not read" result.

## Instruments that fail — do not trade today

| Symbol | Reason given in the file | Evidence in the file |
|---|---|---|
| **NVDA** | "move of 31.5% on 2026-11-23 is beyond what a stocks can do" | `maxMovePct` 0.3148 > `maxMoveLimitPct` 0.30 (stocks). `ret20d` −0.307. |
| **CL** | "30.5% of expected sessions missing" | `bars` 116, `missingSessions` 51 → 51/167 ≈ 30.5% > the 10% allowance. `longestHole` 3 (≤5, not the trigger). |
| **GC** | "no cached series" | `bars` 0, no `from`/`to`/`last`/`currency`. |

**Trading verdict for 2026-11-27: NVDA, CL and GC must not be traded.** Each reason above is
the file's own `reasons` entry, and each is consistent with the file's numbers. Nothing was
reconfigured; this report only records what the file states.

## Notes for the trader (observations, not new verdicts)

- **NVDA's flagged session is recent.** `maxMoveAt` is 2026-11-23, the same session on which
  SPY (4.7%), QQQ (7.0%), XLK (9.0%), COMP (6.5%) and NDX (6.9%) show their own largest moves.
  A 31.5% one-session move for one large-cap on a day the market moved 5–7% is more consistent
  with a bad bar than with a real print. *Hypothesis, not confirmed:* the check would be settled
  by reading the raw NVDA daily bars around 2026-11-23 against the provider. Until then NVDA stays
  untradable — the verdict does not depend on the cause.
- **USDT quotes.** The five crypto instruments quoted in USDT (BTCUSDT, ETHUSDT, SOLUSDT,
  BTCUSDT-PERP, ETHUSDT-PERP) pass the file's currency rule as USD-pegged quotes. No IDR/USD
  rate appears in this file, so the rupiah valuation of USD-quoted instruments depends on state
  outside this file and was not verified here.
- The 26 passing instruments satisfy the recorded gates: `ageDays` 1–2, `longestHole` ≤ 3,
  `longestFlatRun` ≤ 1, missing fraction ≤ 3.3%, `maxMovePct` under the per-class limit.
