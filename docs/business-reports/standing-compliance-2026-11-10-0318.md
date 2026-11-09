# Standing Compliance Report — 2026-11-10 03:18

Snapshot basis: `business-snapshot.json` generated 1794251884014; market feed `business-market.json` generated 1794251883992. Standing book: NAV 942,086.59 IDR, cash 803,751.66 IDR, gross exposure 425,638.53 IDR, 3 open positions (XOM, NVDA, GLD), 0 trades today, kill switch off. Realized PnL -23,689.54 IDR (-2.37% of starting capital) with 3,275.90 IDR in fees and leverage 0.4518x. Desk decisions this cycle were skips only (3 below notional floor: XLE, JPM, IWM; 5 already at target: XOM x3, GLD, NVDA); no new promotions and `promotions: []`.

## Hard-limit checklist

| Limit | Measured | Result |
|---|---:|---|
| 20% per instrument | XOM 14.60%, NVDA 15.33%, GLD 15.25% of NAV | PASS |
| 100% gross / NAV | 425,638.53 / 942,086.59 = 45.18% | PASS |
| 2x leverage | 0.4518x | PASS |
| 25% drawdown | 5.79% | PASS |
| 5% daily loss | No breach recorded; cumulative realized PnL -2.37% of starting capital and prior session change -4.85%, both below 5% | PASS (not re-measured at session open) |
| Max 6 positions | 3 / 6 | PASS |
| Max 20 trades | 0 of 20 today | PASS |
| Min notional 5,000 IDR | Smallest filled order 5,383.52 IDR; latest fills 139,343.69 and 141,937.98 IDR | PASS |
| Max order notional 20% of NAV | Latest fills 14.78% (XLE) and 15.06% (IWM) of NAV | PASS |
| Promoted strategy support | All held symbols run promoted strategies: XOM (10/30, 15/20, 10/40), NVDA (mean reversion entry 1, period 20), GLD (30-day momentum) | PASS |
| Risk-reducing order exceptions | Latest IWM and XLE sells cleared as reduceOnly with empty warnings; no risk-reducing order blocked | PASS (no exception required this cycle) |

## Data-integrity exceptions

- `CL` (futures, alphavantage): not tradable — last bar 2026-11-03 is 7 days old and 31.0% of expected sessions are missing. Exclude from any new desk signal until refreshed or replaced.
- `GC` (futures, alphavantage): not tradable — no cached series exists. Exclude until data is populated.
- Cash/marketable instruments (AAPL through XOM, SPY through GLD, indices, FX, crypto, crypto perps) report `tradable: true`. They carry `missingSessions` of 10 (equities/ETFs) or 6 (FX) with longest holes of 1–2 sessions and `ageDays: 4`, consistent with the 2026-11-06 last bar and expected market closure; no exception raised.
- Standing open positions are valued at current cached prices; no fill/position mismatch detected. Open unrealized PnL: XOM -17,840.14, NVDA -13,326.41, GLD +218.57 IDR.

## Promoted strategies below 0.5 OOS Sharpe

Five promoted strategies still show out-of-sample Sharpe below the 0.5 floor although their own validation notes record pass. These are unchanged from the prior cycle; reconcile or downgrade before accepting new size. A research-stage candidate, `XLE-trend-fast10-slow30` (OOS Sharpe -1.816), is also below the floor but is not promoted and carries no position-sizing authority.

| Strategy | OOS Sharpe | Validation |
|---|---:|---|
| XLE-trend-fast10-slow20 | -0.075 | pass |
| XOM-trend-fast10-slow30 | -0.113 | pass |
| GLD-momentum-lookback30-threshold0 | 0.308 | pass |
| XOM-trend-fast15-slow20 | 0.459 | pass |
| XOM-trend-fast10-slow40 | 0.070 | pass |

NVDA-mean_reversion-entry1-period20 (0.738), JPM-mean_reversion-entry1-period30 (1.663) and IWM-mean_reversion-entry1-5-period10 (1.303) remain above the floor. Desk decisions this cycle are still skips (3 below notional floor: XLE, JPM, IWM; 5 already at target: XOM x3, GLD, NVDA), so there is no position-sizing impact, but the promotion state is stale relative to measured OOS evidence.

## Verdict

Compliant against all quantitative hard limits: exposure, leverage, drawdown, positions, trades, notional floors, promoted-strategy coverage and risk-reducing flow are within limits and no risk-approval warnings are open. Two data-integrity exceptions (CL, GC) require exclusion from tradable inputs, and five previously promoted strategies require reconciliation before any new sizing or promotion activity. No intervention required this cycle.

## Next actions

1. Exclude CL and GC from desk inputs and refresh or replace their series before the next rebalance.
2. Reconcile or downgrade the five sub-0.5 OOS Sharpe promoted strategies per their own records before accepting new size.
3. Track daily loss explicitly against session-open NAV; today's check relied on cumulative realized PnL and the prior -4.85% daily change.
4. Continue patrol; report any new exception if data or exposure changes.
5. Re-run standing compliance at the next cycle if new fills or data updates alter exposure.
