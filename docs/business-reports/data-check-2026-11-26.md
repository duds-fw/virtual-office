# Market data integrity check — 2026-11-26

Source: `state/business-market.json` (snapshot date 2026-11-26).

**Instruments checked: 29. Passed: 26. Failed: 3.**

## Failed instruments

| Symbol | Reasons (as recorded in the snapshot) | May it be traded today? |
| --- | --- | --- |
| NVDA | "move of 31.5% on 2026-11-23 is beyond what a stocks can do" | No |
| CL | "30.5% of expected sessions missing" | No |
| GC | "no cached series" | No |

Supporting series facts, read from the same entries:

- NVDA — largest single move 31.5% on 2026-11-23, against the 30% limit recorded for stocks.
- CL — 51 missing sessions out of 167 expected (116 bars held), longest gap 3 sessions.
- GC — 0 bars; no series was cached.

## What this means

NVDA, CL and GC are excluded from trading today; the other 26 instruments pass the check and stay tradable. Each failed instrument needs its own series fixed before it can come back: NVDA's price history contains a move larger than the limit recorded for a stock, CL's history is missing roughly a third of its expected sessions, and GC has no cached series at all. The snapshot's own gaps list is empty, so these three problems are recorded per instrument rather than as separate gap entries. Until the data behind those three series is corrected and the check is run again, no order may be placed in them.
