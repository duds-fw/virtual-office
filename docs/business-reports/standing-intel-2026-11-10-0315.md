# Standing Intel — 2026-11-10 03:15

## Status

No change since 02:55. Account NAV 942,086.59 IDR, cash 803,751.66, gross 425,638.53, leverage 0.45x against a 2.0x limit, drawdown 5.79% against 25%, realised PnL -23,689.54 IDR, fees 3,275.90, tradesToday 0 and 3 open positions. XOM remains long 0.0458 units at 3,002,247 IDR (value 137,543.38; -17,840.14), NVDA long 0.0428 at 3,378,184 (144,443.35; -13,326.41), GLD short 0.0213 at 6,742,612 (143,651.80; +218.57). Desk decisions continue to hold: 5 promoted strategies at target (XOM 10/30, GLD momentum, NVDA mean reversion, XOM 15/20, XOM 10/40), while 3 promoted sleeves are below the notional floor and cannot trade (XLE 10/20 trend, JPM mean reversion 30/1, IWM mean reversion period 10 entry 1.5). Snapshot records no promotions in the current run.

## Promoted strategies (8)

1. XLE 10/20 trend — total Sharpe 1.35 (IS 1.96, OOS -0.08), MDD 13.94%, hit rate 70.9%, profit factor 3.37, 15 OOS trades.
2. XOM 10/30 trend — total 1.17 (IS 1.11, OOS -0.11), MDD 22.66%, hit rate 50.0%, 11 OOS trades.
3. GLD 30-day momentum (threshold 0) — total 1.31 (IS 1.60, OOS 0.31), MDD 13.87%, OOS profit factor 0.37, 21 OOS trades.
4. NVDA mean reversion 20/1 — total 1.06, OOS 0.74 over 27 held-out trades, MDD 18.95%, strongest live mean-reversion sleeve.
5. XOM 15/20 trend — total 1.74 (IS 2.04, OOS 0.46), MDD 13.45%, 21 OOS trades.
6. XOM 10/40 trend — total 1.30 (IS 1.43, OOS 0.07), MDD 17.23%, only 23 total trades, below the 30-trade floor.
7. JPM mean reversion 30/1 — OOS Sharpe 1.66, 18 held-out trades, MDD 8.88%, best risk-adjusted mean-reversion sleeve.
8. IWM mean reversion 10/1.5 — OOS 1.30, 22 held-out trades, MDD 4.37%, cleanest candidate.

Only #4, #7 and #8 clearly clear the 0.5 OOS Sharpe floor; the remaining five are live while their held-out performance is below admission standard.

## Research strategies (2)

- XLE 10/30 trend — total 1.00 (IS 1.69, OOS -1.82), OOS profit factor near zero, 11 held-out trades. Do not promote without a markedly better sweep.
- JPM 10-bar mean reversion, 1.5 sigma — created 2026-11-09; total 1.01, IS 0.56, OOS 1.63 over 14 trades, MDD 2.34%. Promising but validate beyond the single holdout.

## Candidate and rule assessment

The promotion gate requires Sharpe >= 1.0, MDD <= 25%, trades >= 30, OOS trades >= 10 and OOS Sharpe >= 0.5. The latest sweep evaluated 1,107 parameter sets from a 41-symbol menu with instruments mostly at 290 bars from 2025-09-15 to 2026-11-06. Three fully clear the gate: JPM MR 10/1.5 (Sharpe 1.01, OOS 1.63, 64 trades, 14 OOS), AAPL trend 10/20 (Sharpe 1.05, OOS 1.31, 40 trades, 12 OOS) and IWM MR 10/1.5 (Sharpe 1.67, OOS 1.24, 67 trades, 22 OOS, already promoted). Most sets fail the in-sample Sharpe check; CL sets fail trade-count floors despite attractive metrics (CL 10/1.5 MR: 2.87 on 19 total trades, 7 OOS). Many near-misses show OOS Sharpe above 1.5 on 3-8 slices while full-sample Sharpe is negative, which is overfitting. JPM 10/1.5 and AAPL 10/20 need QA validation; AAPL 10/20 is new.

## OOS Sharpe risk

Five of eight promoted strategies sit below the required 0.5 held-out floor: XLE 10/20 (-0.08), XOM 10/30 (-0.11), GLD (-0.31), XOM 15/20 (0.46) and XOM 10/40 (0.07). Three XOM trend variants are currently at target while the held long is down -17,840 IDR and XOM is down -11.42% over 20 days, so the ambiguity is live in the book, not merely theoretical. Validation records are also not internally consistent: XLE 10/20 cites 2.257 OOS on 14 trades where measured is -0.08 on 15, and XOM 15/20 cites 0.6079 OOS on 19 trades where measured is 0.46 on 21. Promotion appears unblocked because execution-time validation is advisory rather than a hard pre-condition. Recommend a QA re-run, reconciliation of cited versus measured metrics, and a gate-before-promotion rule covering both OOS Sharpe and trade-count floors rather than paper-only compliance alone.

## Data-integrity exclusions

- Bar staleness: equity, ETF and FX instruments ended 2026-11-06 and are ageDays 4; crypto ends 2026-11-09. 20-day returns and position PnL are indicative until refresh.
- CL futures are non-tradable, with only 100 cached bars, last bar 2026-11-03, 31.0% missing sessions and the longest hole at 3 bars. Candidates are excluded and high Sharpe on this sample is rejected on completeness and stale tape.
- GC futures has no cached series. The GLD short of 143,651.80 IDR cannot be cross-checked; ingest GC or remove it from the menu.
- Validation records for XLE 10/20 and XOM 15/20 do not match measured snapshots, so evidence fields are advisory until reconciled.
- No promotions were recorded in the current snapshot.

## Recommendations and next actions

1. Refresh market data to under one day old and backfill or mark CL and GC non-tradable before the next desk sweep.
2. QA should re-run OOS for XLE 10/20 and XOM 15/20, reconcile cited versus measured metrics, and recommend demotion or paper-only status for the below-floor five.
3. Formally gate promotions on OOS Sharpe and trade-count floors at execution time, not as post-hoc advisory.
4. Fix notional-floor handling so sub-1% weight changes can execute: aggregate sleeve signals or reduce the per-name floor.
5. Advance JPM 10-bar MR 1.5 sigma and AAPL trend 10/20 through walk-forward validation over larger samples before promotion.
6. Archive XLE 10/30 research unless a new sweep clears 0.5 OOS Sharpe; define the OOS floor as a hard admission criterion.>