# Standing data-integrity patrol — 2026-11-27 08:32 (office clock, Asia/Jakarta)

Book date: **2026-11-27** (`business-snapshot.json`, generatedAt 1795743130237).
Market verdict: `business-market.json`, generatedAt 1795743130218, 28 instruments.
Counts: **25 OK** (`tradable: true`, no reasons) / **3 non-OK** (`tradable: false`).

## Non-OK instruments — exact observed reasons

- **CL** (futures/alphavantage, 112 bars, to 2026-11-19): `"30.5% of expected sessions missing"`; `missingSessions` 49, `longestHole` 3.
- **GC** (futures/alphavantage, **0 bars**): `"no cached series"`.
- **NVDA** (equities/nasdaq, 303 bars, to 2026-11-25): `"move of 31.5% on 2026-11-23 is beyond what a stocks can do"`.

The prompt's example reasons (an Alpha Vantage rate-limit message in the latest CL bar text; `"Invalid API call"` for GC) are **not** present in `business-market.json`; the strings above are the exact persisted verdicts, not inferred feed errors.

## Concrete consequence for the office

- Promoted strategy **`CL-mean_reversion-entry1-period10`** depends on `CL` alone; its `promoted`/validation-pass record rests on the same 112-bar, 49-session-hole series. Its metrics (46 trades, 11 OOS, sharpe 1.20) are not trustworthy evidence while the feed is failed.
- Research rule **`CL-mean_reversion-entry1-5-period10`** also depends on `CL`; it is not promoted (22 trades, 6 OOS), and must not be re-promoted off this feed.
- The snapshot already records the correct control: decision for `CL` is `"refused"` with reason `"data integrity: 30.5% of expected sessions missing"`.
- **`NVDA-mean_reversion-entry1-period20`** depends on `NVDA`; it is `research`, **not promoted**. Historical orders/fills reference a 1.00 target weight, but the orphan-exit decision correctly says the strategy "is not promoted". No new risk on this symbol.
- **GC** has no strategy or rule in the snapshot and zero bars: nothing can be evaluated, promoted, or traded on it.
- Rule: no new position, promotion, re-validation credit, or risk may be opened on any failed feed (`NVDA`, `CL`, `GC`) until clean bars are restored and the affected evidence is re-measured.

## Verdict

**FAIL — 3 of 28 instruments carry non-OK verdicts; CL is already refused and must stay refused, NVDA/GC must not be opened.**

Read-only patrol: no state changed, no order placed, live trading and real capital remain off.