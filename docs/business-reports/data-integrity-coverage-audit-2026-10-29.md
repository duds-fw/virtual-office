# Data Integrity Coverage Audit — 2026-10-29

**Scope:** all six market family keys in `MARKETS` (`equities`, `etfs`, `indices`, `fx`, `crypto`, `futures`), 28 instruments in `/home/stocks/state/business-market.json`.
**Acceptance criterion audited:** `ac_data` — "Every market family in scope is covered by a daily data integrity report."
**Role/authority:** Data Analyst, read-only audit. No configuration, market data, state, or report file was edited.

## 1. Daily report exists and is dated

File: `docs/business-reports/data-check-2026-10-29.md`. Header: `# Market Data Integrity Check — 2026-10-29`. Summary line: "28 instruments checked; 26 pass and are tradable today." It names the 2 non-tradable instruments with exact reasons and per-instrument verdicts ("NOT TRADABLE TODAY") and lists the 26 tradable symbols.

## 2. Family coverage

| Family | Configured symbols in business-config MARKETS | Instruments in state/business-market.json | Tradable / passing | Exceptions and reasons |
|---|---:|---:|---:|---|
| equities | 8 — AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM | 8 | 8 | none |
| etfs | 6 — SPY, QQQ, IWM, XLK, XLE, GLD | 6 | 6 | none |
| indices | 2 — COMP, NDX | 2 | 2 | none |
| fx | 5 currencies — EUR, JPY, GBP, SGD, AUD (quote USD) | 5 (EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD) | 5 | none |
| crypto | 3 — BTCUSDT, ETHUSDT, SOLUSDT | 3 | 3 | none |
| futures | 4 — BTCUSDT, ETHUSDT (perpetual bases), CL, GC (traditional) | 4 (BTCUSDT-PERP, ETHUSDT-PERP, CL, GC) | 2 | CL, GC — "no cached series" |

Total market instruments in scope = 28; tradable/passing = 26; failing = 2.

## 3. Evidence that the daily report matches business-market counts by family

| Family | State instruments | State tradable | Report tradable names | Match |
|---|---:|---:|---:|---|
| equities | 8 | 8 | 8 | yes |
| etfs | 6 | 6 | 6 | yes |
| indices | 2 | 2 | 2 | yes |
| fx | 5 | 5 | 5 | yes |
| crypto | 3 | 3 | 3 | yes |
| futures | 4 | 2 | 2 | yes |
| **Total** | **28** | **26** | **26** | **yes** |

Every tradable symbol named in `data-check-2026-10-29.md` exists in `state/business-market.json` with `tradable: true`. CL and GC appear with `tradable: false` and reasons `["no cached series"]`, matching the report's exception rows.

## 4. Disposition of exceptions (CL and GC)

CL and GC are configured under `MARKETS.futures.traditional` (`provider: alphavantage`, `enabled: true`, `requires: ALPHAVANTAGE_API_KEY`). They are traditional futures — WTI crude and gold — and are in scope:

- `state/business-market.json`: CL and GC have `bars: 0`, `tradable: false`, reason "no cached series".
- `docs/business-reports/data-check-2026-10-29.md`: CL and GC have explicit "NOT TRADABLE TODAY" verdicts with exact reason "no cached series".
- `docs/data-providers.md` section 2: the traditional futures feed requires an owner-supplied `ALPHAVANTAGE_API_KEY`; this office does not substitute a proxy and reports the gap instead.

There is no silent exclusion: both exceptions are present, counted and named in the daily report.

## 5. Verdict

`ac_data` = **met**. All six market families in `MARKETS` are represented by the daily dated report: five families pass all of their instruments (24 of 24), and futures (the sixth) is covered with both its passing perpetuals and its two explicitly failed traditional contracts. The report's 28/26 counts reconcile exactly to `state/business-market.json` by family and symbol. The only two failures are reported individually with exact reasons.

## 6. Verification

- Read-only audit: no shell command was executed during verification.
- `business-config.js`, `state/business-market.json`, `docs/business-reports/data-check-2026-10-29.md`, and `docs/data-providers.md` were read only.
- No writes to market cache, configuration, state, or report artifacts.
- No secrets or credentials accessed; `ALPHAVANTAGE_API_KEY` is referenced by variable name only.
