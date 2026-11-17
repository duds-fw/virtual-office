# Cross-Market Opportunity Scan — 2026-11-17

Business Economist. Scope: 28 instruments (`business-market.json`), 40 measured
rules (`business-candidates.json`), 12 strategies and 2 positions
(`business-snapshot.json`). All figures measured; "not recorded" means absent.

## 1. Coverage by asset class

| Asset class | Market key | Present | Tradable | ≥1 measured candidate |
|---|---|---:|---:|---:|
| Equities | `stocks` | 8 | 8 | 7 |
| ETFs | `etf` | 6 | 6 | 4 |
| Indices | `index` | 2 | 2 | 1 |
| FX | `fx` | 5 | 5 | 1 |
| Crypto spot | `crypto` | 3 | 3 | 0 |
| Futures | `futures` | 4 | 2 | 1 |
| **Total** | | **28** | **26** | **14** |

The gap is research-side, not data-side: the 3 crypto spot instruments are
tradable with 1006 clean bars each (`missingSessions: 0`, age 2d) and zero rules.
GOOGL, QQQ, XLE and NDX carry bars and no candidate record. CL and GC are the
only untradable instruments (section 4).

## 2. Measured edge outside AAPL and XOM

Best rule per class by in-sample Sharpe, excluding the two held names:

| Class | Best candidate | Sharpe | Trades | Max DD | OOS Sharpe / trades | All five checks |
|---|---|---:|---:|---:|---|---|
| Equities | `JPM-mean_reversion-entry1-5-period10` | 1.0022 | 64 | 5.21% | 1.6136 / 14 | yes — promoted |
| ETFs | `IWM-mean_reversion-entry1-5-period10` | 1.6507 | 67 | 4.37% | 1.3319 / 21 | yes — promoted |
| Indices | `COMP-mean_reversion-entry1-5-period30` | −0.0260 | 67 | 12.05% | 2.3565 / 16 | no — Sharpe |
| FX | `EURUSD-momentum-lookback30-threshold0` | −0.7240 | 118 | 11.04% | 1.8861 / 22 | no — Sharpe |
| Crypto spot | not recorded | — | — | — | — | — |
| Futures | `CL-mean_reversion-entry1-5-period10` | 2.1613 | 21 | 1.85% | 1.9295 / 6 | no — trades |

JPM and IWM are not new discoveries: both are already `promoted` in the snapshot
and validated (`validation-2026-11-12.md`, `validation-2026-11-16.md`). Neither
is held because `decisions[]` records "no entry signal" for both — the rules are
in the book, the market has not opened a trade. The genuinely unheld edge is in
indices, FX and futures, and in each case one check stands between the rule and
promotion.

## 3. Opportunities worth a validation cycle

1. **CL — `mean_reversion-entry1-5-period10`** (futures). Sharpe 2.1613,
   21 trades, max DD 1.85%, OOS Sharpe 1.9295 on 6 trades. Fails two volume
   floors: 21 trades against `minTrades 30`, 6 OOS trades against
   `minOutOfSampleTrades 10`. CL itself is untradable (109 bars, 2026-06-12 →
   2026-11-16, `missingSessions: 49`, "31.0% of expected sessions missing",
   longest hole 3). Largest measured edge in the book on the thinnest sample.

2. **COMP — `mean_reversion-entry1-5-period30`** (indices). Sharpe −0.0260,
   67 trades, max DD 12.05%, OOS Sharpe 2.3565 on 16 trades. Fails the 1.0
   Sharpe floor only; the other four checks are green. Flat in-sample, strong
   out-of-sample — an over-fit-to-nothing signature needing re-measurement, not
   promotion. COMP also has no direct tradable venue in this book.

3. **SPY — `mean_reversion-entry1-period30`** (ETFs). Sharpe 0.0912, 96 trades,
   max DD 13.31%, OOS Sharpe 2.5251 on 17 trades. Fails the 1.0 Sharpe floor
   only. Strongest sample in the scan (96 trades) with no in-sample edge — the
   rule as specified is the problem, not the evidence.

Supporting, not proposed: GLD `mean_reversion-entry1-5-period30` has the same
one-check shape (Sharpe −0.4334, 68 trades, DD 16.23%, OOS 2.0132 on 14 trades).
`CL-mean_reversion-entry1-period10` was validated 2026-11-17 and failed the
Sharpe floor (0.81597); that is a different rule and does not cover the above.

## 4. What cannot be assessed

- **CL and GC are untradable.** CL is `tradable: false` on session completeness
  (31.0% missing). GC has `bars: 0`, reason "no cached series", and no
  `assetClass`, `from`, `to` or `ageDays` — nothing about GC is measurable.
- **Crypto spot has no measured candidates.** Three tradable instruments with
  1006 bars each and zero rules evaluated.
- **No candidate is promotable that has not passed validation**, and no class is
  fully covered: 14 instruments have a tradable name and no measured rule.

## 5. Verdict

Verdict: measured edge outside the held names is real but gated — JPM and IWM
already pass and wait only on entry signals, while the best unheld candidates
each miss exactly one check, so the week's work is validation and data repair,
not promotion.

---

Caveats: `business-candidates.json` records `menuSize: 41` against 40 candidate
records (`evaluated: 1107`), a one-record mismatch unexplained by any other
field. The snapshot also holds `XLE-trend-fast10-slow20`, demoted by
`desk-remeasurement` ("out-of-sample sharpe 0.17 is below 0.5"), with no matching
candidate record — the menu is a subset of the book, not the whole of it.
