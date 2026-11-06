# Standing Compliance Report — 2026-11-06 18:45

## Account / Risk Limits (PASS)
- NAV IDR 935,051.25; drawdown 6.49% (limit 25%); leverage 0.75 (limit 2.0); gross 75.0% of NAV (limit 100%).
- Open positions 5/6; trades today 2/20; kill switch off.
- Fees paid IDR 2,713; realized PnL -IDR 6,731; combined unrealised losses ≈ -IDR 55.3k (XLE -18.8k, XOM -18.5k, NVDA -17.5k, GLD -0.68k, IWM 0).

## Strategy Promotion Compliance (FLAG)
Four **promoted, live** strategies breach the out-of-sample Sharpe floor of 0.5 yet remain promoted and are driving/represented in the book:
- `XLE-trend-fast10-slow20` — OOS Sharpe -0.108 (note admits "below 0.5"); validation record claims OOS Sharpe 2.257 / 14 trades vs measured -0.108 / 15 trades (mismatch).
- `XOM-trend-fast10-slow30` — OOS Sharpe -1.507 (note "0.18 below 0.5"); validation claims all five criteria met.
- `XOM-trend-fast15-slow20` — OOS Sharpe 0.318 (note "0.32 below 0.5"); validation claims OOS Sharpe 0.608.
- `XOM-trend-fast10-slow40` — OOS Sharpe 0.341 (note "0.34 below 0.5"); validation claims all criteria met.

QA validation notes for these four are stale/inconsistent with measured metrics — promotion evidence not reproducible from the current snapshot. Recommend suspending these strategies from new risk until re-validated or de-promoted; existing positions XLE/XOM retained.

## Orders / Refusals This Cycle (worth noting)
- Filled today: IWM mean_reversion entry (IDR 140,302) and NVDA add (IDR 7,770). IWM unrealised PnL recorded as 0 — fresh position, no mark yet.
- Decisions: 7 strategies skipped "already at target"; `JPM-mean_reversion-entry1-period30` skipped — below notional floor (refusal worth noting; no JPM exposure taken).
- `promotions: []` — no new promotions this round; all promoted set is carried forward, including the four OOS-floor breaches above.
- Concentration: three promoted XOM trend variants (10/30, 15/20, 10/40) overlap on a single symbol; effectively single-XOM exposure despite three strategy labels.

## Verdict
Account-level risk limits compliant. **Compliance gap**: four promoted strategies fail the 0.5 OOS Sharpe floor and carry stale QA validation; three redundantly target XOM. Action required before next live cycle: re-validate or de-promote the four breaches and deduplicate XOM strategy overlap.
