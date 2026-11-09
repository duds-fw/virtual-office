# Standing Compliance Report — 2026-11-10 01:25

Snapshot basis: `business-snapshot.json` generated 1794246806066; market feed `business-market.json` generated 1794246806034. Standing book: NAV 942,086.59 IDR, gross exposure 425,638.53 IDR, 3 open positions (XOM, NVDA, GLD), 0 trades today, kill switch off.

## Hard-limit checklist

| Limit | Measured | Result |
|---|---:|---|
| 20% per instrument | XOM 14.60%, NVDA 15.33%, GLD 15.25% of NAV | PASS |
| 100% gross / NAV | 425,638.53 / 942,086.59 = 45.18% | PASS |
| 2x leverage | 0.4518x | PASS |
| 25% drawdown | 5.79% | PASS |
| 5% daily loss | No daily-loss breach reported; realized PnL -23,689.54 IDR (-2.37% of starting capital) is cumulative, with last recorded session change -4.85%, below 5% | PASS (not measured at session open) |
| Max 6 positions | 3 / 6 | PASS |
| Max 20 trades | 0 of 20 today | PASS |
| Promoted strategy support | All held symbols (XOM, NVDA, GLD) run promoted strategies: XOM-trend-fast10-slow30/fast15-slow20/fast10-slow40, NVDA-mean_reversion-entry1-period20, GLD-momentum-lookback30-threshold0 | PASS |
| Risk-reducing order exceptions | Latest IWM and XLE sells cleared as reduceOnly with empty warnings; no risk-reducing order is blocked | PASS (no exception required this cycle) |

## Data-integrity exceptions

- `CL` (futures, alphavantage): not tradable — last bar 2026-11-03, 7 days old; 31.0% of expected sessions missing. Exclude from any new desk signal until refreshed.
- `GC` (futures, alphavantage): not tradable — no cached series. Exclude until data is populated.
- Cash instruments (AAPL–GLD, SPY–XLE, indices, FX, crypto, crypto perps) report `tradable: true`. They carry `missingSessions: 10` (equities/ETFs) or 6 (FX) with longest holes of 1–2 sessions and `ageDays: 4`, consistent with the 2026-11-06 last bar and expected market closure; no exception raised.
- Standing open positions are valued at current cached prices; no fill/position mismatch detected.

## Standing promoted-strategy exception (unchanged)

Five promoted strategies still show out-of-sample Sharpe below the 0.5 floor although their validation notes record pass: XLE-trend-fast10-slow20 (-0.075), XOM-trend-fast10-slow30 (-0.113), GLD-momentum-lookback30-threshold0 (0.308), XOM-trend-fast15-slow20 (0.459), XOM-trend-fast10-slow40 (0.070). Desk decisions this cycle remain skips (3 below notional floor: XLE, JPM, IWM; 5 already at target: XOM×3, GLD, NVDA), so there is no position-sizing impact, but the promotion state is stale relative to measured OOS evidence.

## Verdict

Compliant against all quantitative hard limits: exposure, leverage, drawdown, positions, trades, promoted-strategy coverage, and risk-reducing flow are within limits, and no risk-approval warnings are open. Two data-integrity exceptions (CL, GC) require exclusion from tradable inputs, and five previously promoted strategies require reconciliation before any new sizing or promotion activity.

## Next actions

1. Exclude CL and GC from desk inputs and refresh or replace their series before the next rebalance.
2. Reconcile/downgrade the five sub-0.5 OOS Sharpe promoted strategies (per strategy records' own notes) before accepting new size.
3. Track daily loss explicitly against session-open NAV; today's check relied on cumulative realized PnL and the prior -4.85% daily change.
4. Continue patrol; no intervention required this cycle.