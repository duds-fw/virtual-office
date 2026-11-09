# Standing Intel — 2026-11-10 02:45

## Snapshot (unchanged since 02:38)

NAV 942,086.59 IDR; cash 803,751.66; gross 425,638.53; leverage 0.45x (limit 2.0x); drawdown 5.79% (limit 25%); realised PnL -23,689.54 IDR; fees 3,275.90; tradesToday 0; openPositions 3. Holds: XOM long 0.0458 @ 3,002,247 (value 137,543.38; unrealised -17,840.14), NVDA long 0.0428 @ 3,378,184 (value 144,443.35; -13,326.41), GLD short 0.0213 @ 6,742,612 (value 143,651.80; +218.57). Desk signals covered all 8 promoted strategies: 5 skipped as already at target (XOM fast10/30, GLD momentum, NVDA MR, XOM fast15/20, XOM fast10/40), and XLE trend, JPM MR30 and IWM MR1.5 as below the notional floor; no orders filled today.

## Promoted strategies (8)

1. XLE 10/20 trend — total Sharpe 1.35 (IS 1.96, OOS -0.08); MDD 13.94%, hit 70.9%, PF 3.37; 55 trades, 15 OOS. OOS negative.
2. XOM 10/30 trend — total 1.17 (IS 1.11, OOS -0.11); MDD 22.66%, hit 50.0%, PF 5.08; 34 trades, 11 OOS.
3. GLD 30-day momentum (threshold 0) — total 1.31 (IS 1.60, OOS 0.31); MDD 13.87%, hit 82.6%, OOS PF 0.37; 92 trades, 21 OOS.
4. NVDA mean-reversion 20/1 — total 1.06, sortino 1.25, OOS Sharpe 0.74 over 27 trades, MDD 18.95%; strongest pure-OOS mean-reversion on the book.
5. XOM 15/20 trend — total 1.74 (IS 2.04, OOS 0.46); MDD 13.45%, hit 81.2%, OOS win 66.7%; 69 trades, 21 OOS.
6. XOM 10/40 trend — total 1.30 (IS 1.43, OOS 0.07); MDD 17.23%, hit 69.6%; only 23 trades total (below the 30-trade floor), 11 OOS.
7. JPM mean-reversion 30/1 — total 1.01, OOS Sharpe 1.66 over 18 trades, MDD 8.88%, hit 33.3%, PF 3.77; best risk-adjusted promoted MR.
8. IWM mean-reversion 10/1.5 — total 1.60, OOS Sharpe 1.30 over 22 trades, MDD 4.37%, hit 56.1%, PF 7.30; cleanest live candidate.

Only #4, #7 and #8 clear the 0.5 OOS Sharpe floor; five promoted strategies remain live at or below that floor.

## Research strategies (2)

- XLE 10/30 trend — total Sharpe 1.00 (IS 1.69, OOS -1.82); OOS profit factor 0.0005, in-sample hit 88.9% collapses to 45.5% OOS; 50 trades, 11 OOS. Do not promote; re-parameterise or archive.
- JPM 10-bar mean-reversion 1.5sigma — newest, created 2026-11-09; total 1.01 (IS 0.56, OOS 1.63 across 14 trades), MDD 2.34%, OOS PF 6.30, hit 57.1%. Promising but weak in-sample and small sample; validate before promotion.

## Candidate / rule assessment

Promotion criteria: Sharpe >= 1.0, max drawdown <= 25%, trades >= 30, OOS trades >= 10, OOS Sharpe >= 0.5. The sweep evaluated 1,107 parameter sets across a 41-symbol menu (bars typically 290). Three candidates pass every gate: JPM mean-reversion 10/1.5 (Sharpe 1.01, OOS 1.63, 64 trades, 14 OOS), AAPL trend 10/20 (1.05, OOS 1.31, 40 trades, 12 OOS), and IWM mean-reversion 10/1.5 (1.67, OOS 1.24, 67 trades, 22 OOS — already promoted and at target). The remainder fail at least one gate, most often in-sample Sharpe under 1.0 or, on CL, fewer than 30 total trades and 10 OOS trades. Many failing sets show inflated OOS Sharpe on tiny samples (2-7 trades) with OOS profit factors of 2-4; these should not be read as edge. JPM 10/1.5 and AAPL 10/20 are fresh candidates awaiting QA validation. JPM 10/1.5 is already held in research; AAPL 10/20 is new to the passing set this cycle.

## OOS Sharpe risk

Five of eight promoted strategies fail the 0.5 OOS floor: XLE 10/20 (-0.08), XOM 10/30 (-0.11), GLD momentum (0.31), XOM 15/20 (0.46), XOM 10/40 (0.07). Validation documents do not reconcile with measured results: XOM 15/20 carries an internal note claiming 0.6079 OOS Sharpe on 19 trades versus the measured 0.46; XLE 10/20 cites 1.81/2.26 IS/OOS Sharpe on 61/14 trades against measured 1.96/-0.08 on 43/15. These promotions were still filed as passes, so no operational gate stops below-floor strategies from running; thesis drift outpaced enforcement. Risk concentrates in the XOM trend block (three promoted variants, all at target), where the held long is underwater -17,840 IDR alongside a 5-day -11.42% move. Tighten the OOS-weak set to paper-only pending a re-sweep, or obtain explicit owner sign-off to retain.

## Data-integrity exclusions

- Tape staleness: all equity, ETF and FX bars last mark 2026-11-06 (ageDays 4); crypto to 2026-11-09. Basket decisions and PnL are as-of 06 Nov; 20-day ranks rest on 4-day-old prices, so desk output is indicative until refresh.
- CL futures (alphavantage) non-tradable: last bar 2026-11-03, 31.0% missing sessions. CL candidates excluded from promotion despite CL 10/1.5 mean-reversion showing 2.87 Sharpe on only 19 total / 7 OOS trades on stale data.
- GC futures has no cached series; the GLD short at 143,651.80 IDR cannot be cross-checked. Ingest or drop from the menu.
- Validation record integrity: XLE 10/20 and XOM 15/20 evidence does not match measured snapshots; demotion criteria are not enforced at execution time.

## Recommendations & next actions

1. Refresh market data to under one day of staleness before the next desk run; backfill CL and ingest GC, or mark both non-tradable and remove from the menu.
2. QA audit: re-run OOS for XLE 10/20 and XOM 15/20, reconcile cited versus measured Sharpe and trade counts, and decide paper-only versus demotion for the five below-floor promoted strategies.
3. Hold XOM/NVDA/GLD at target through the tech weakness (20-day: SOL -18.7%, GOOGL -19.0%, NVDA -18.6%, XLK -17.1%); no new trend exposure; re-run signals after data refresh.
4. Advance JPM 10-bar MR (1.5sigma) with walk-forward over a larger sample; promote only after QA. Treat AAPL 10/20 similarly.
5. Fix notional-floor handling — aggregate sleeve signals or lower the per-name floor for sub-0.15 weight deltas on a 1M IDR book (0.45x leverage, 3 open positions) — so XLE/JPM/IWM signals can actually execute.
6. Archive XLE 10/30 research unless a re-sweep lifts OOS Sharpe above 0.5.