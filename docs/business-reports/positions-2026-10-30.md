# Position Review — 2026-10-30

Source: `/home/stocks/state/business-snapshot.json` (date 2026-10-30, generatedAt 1793293839687). Account: NAV IDR 1,082,557.43; cash IDR 554,198.53; gross IDR 528,358.89 (48.8% of NAV); leverage 0.49x; realised PnL IDR 56,295.69; fees IDR 1,194.40; drawdown 6.01%; open positions 3.

## 1. JPM — equities (buy, 0.0375 units)
- **Why open:** Seeded by an office "harness" market buy (`ord_mvsew86v015`, source office, reason "harness") of 0.05 units @ IDR 1,600,000, notional IDR 80,000; then trimmed by a reduce-only sell of 0.0125 units (`ord_mvsg6886001`) after a `near_max_position` warning (would hit 20% of NAV). Remaining 0.0375 units. No desk strategy ever targeted JPM.
- **Promoted strategy behind it:** **None** — no snapshot strategy lists JPM, with no thesis, validation or promotion record. **Finding.**
- **Unrealised result:** Value IDR 203,580.00 vs. cost basis IDR 60,000.00 → +IDR 143,580.00 (+239.3%); 18.8% of NAV.
- **What would close it:** No automated trigger exists. Exit at trader/owner discretion — profit harvest or a further risk trim to stay inside the 20% `maxPositionPct` limit.

## 2. XLE — etfs (buy, 0.148274 units)
- **Why open:** Desk accumulation under `desk_promoted`, three fills "desk_promoted: target weight 1.00": 0.058694 @ IDR 2,555,200 (`ord_mvsew8ai017`), 0.080135 @ IDR 1,239,853.17 (`ord_mvseyver001`), 0.009445 @ IDR 1,095,200 (`ord_mvtj4m65001`); combined notional IDR 259,675.07. Later trend scaling skipped ("already at target") for `XLE-trend-fast10-slow20` and `proposed`.
- **Promoted strategy behind it:** `desk_promoted` ("Promoted", etfs momentum, lookback 20 / threshold 0), status promoted, but with null metrics, validation, promotedAt and promotedBy. Fully validated `XLE-trend-fast10-slow20` also targets XLE.
- **Unrealised result:** Value IDR 162,389.45 vs. cost basis IDR 259,675.07 → -IDR 97,285.62 (-37.5%); 15.0% of NAV.
- **What would close it:** Momentum reversal (target weight to 0), drawdown discipline, or owner discretion. No automatic stop or validated max-drawdown threshold recorded for `desk_promoted`.

## 3. XOM — equities (buy, 0.055759 units)
- **Why open:** Desk buys under `XOM-trend-fast10-slow30`: 0.052635 @ IDR 3,270,224.07 (`ord_mvseyvfn003`) plus a top-up of 0.003125 @ IDR 2,912,320 (`ord_mvtj4m88003`); combined notional IDR 181,227.69. Further scaling skipped ("already at target").
- **Promoted strategy behind it:** `XOM-trend-fast10-slow30` ("XOM 10/30 Trend Crossover"), trend, fast 10 / slow 30, promoted by quality_assurance. Backtest Sharpe 1.600, max drawdown 22.66% (2.34 pp headroom to the 25% kill), hit rate 48.5%, profit factor 5.08; OOS Sharpe 2.409. Validation pass recorded.
- **Unrealised result:** Value IDR 162,389.45 vs. cost basis IDR 181,227.69 → -IDR 18,838.24 (-10.4%); 15.0% of NAV.
- **What would close it:** Trend exit = fast (10-bar) crossing below slow (30-bar) SMA; secondary: drawdown toward the 22.66% max-drawdown level, a 25% portfolio kill, risk limits, or owner discretion.

## Strategy linkage summary
| Position | Promoted strategy behind it |
|---|---|
| JPM (equities) | None — finding |
| XLE (etfs) | `desk_promoted` (promoted, unvalidated metadata) |
| XOM (equities) | `XOM-trend-fast10-slow30` (promoted, QA-validated) |

## Findings
1. **JPM has no promoted strategy behind it.** Created by an office "harness" seed order (`reason: "harness"`) with only a risk-driven partial trim; no thesis, signal logic or automated exit. The +239.3% unrealised gain is unmanaged and the holding is 18.8% of NAV. Recommendation: adopt a JPM strategy through the promotion pipeline before further scaling, or realise profits / trim to policy; until then treat as a manual, out-of-policy holding.
2. **`desk_promoted`, which backs the XLE lot, carries promoted status with null metrics, validation, promotedAt and promotedBy.** It has not met the promotion evidence standard met by `XLE-trend-fast10-slow20` and `XOM-trend-fast10-slow30`, yet XLE is the only position carrying a material unrealised loss (-37.5%). Reconcile `desk_promoted` with QA validation before treating the XLE exposure as promoted-strategy capital.

## Open follow-ups
- XLE is the only position with a material unrealised loss (-37.5%); reassess whether momentum exposure should hold or drawdown discipline should override.
- XOM drawdown headroom is thin (2.34 pp to the 25% kill) on a 22.66% backtest max drawdown — monitor closely.
- JPM has no automated exit; define a trim/profit-harvest rule or reduce to within the 20% name cap.

Report.
