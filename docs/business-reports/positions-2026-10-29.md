# Position Review — 2026-10-29

Source: `/home/stocks/state/business-snapshot.json` (generated 1793275521552, date 2026-10-29).
Account: NAV IDR 1,151,840.62; cash IDR 573,680.87; gross exposure IDR 578,159.75 (50.2% of NAV); leverage 0.50x; realised PnL IDR 56,295.69; fees IDR 1,155.51; drawdown 0.00%; open positions 3; trades today 5.

## 1. JPM — equities (buy, 0.0375 units)

- **Why open:** Seeded by an office "harness" market buy (order `ord_mvsew86v015`, source office, reason "harness") at IDR 1,600,000/unit, notional IDR 80,000. Partially trimmed by a reduce-only market sell of 0.0125 units (order `ord_mvsg6886001`) after the risk check flagged `near_max_position` (post-position would have reached 20.0% of NAV, the configured max). Current holding 0.0375 units remains.
- **Promoted strategy behind it:** None. No JPM strategy exists in the snapshot's `strategies` array (only `XLE-trend-fast10-slow20` and `XOM-trend-fast10-slow30` are present and promoted). The position has no thesis file, no validation evidence and no promotion record.
- **Unrealised result:** Value IDR 231,279.60 vs. remaining cost basis IDR 60,000.00 → **+IDR 171,279.60 (+285.5%)**. Unit mark IDR 6,167,456.10. Position is now ~20.1% of NAV, marginally above the 20% `maxPositionPct` limit because of price appreciation since the trim.
- **What would close it:** No automated close trigger exists for JPM. Exit is at owner/trader discretion — profit harvest or a further risk-trim to bring the position back inside the 20% limit. Price appreciation, not a desk signal, drove the breach.

## 2. XLE — etfs (buy, 0.138829 units)

- **Why open:** Opened by the desk under a promoted strategy, two fills both logged "desk_promoted: target weight 1.00": 0.058694 units at IDR 2,555,200 (order `ord_mvsew8ai017`) and 0.080135 units at IDR 1,239,853.17 (order `ord_mvseyver001`). Combined notional ~IDR 249,331.42.
- **Promoted strategy behind it:** `XLE-trend-fast10-slow20` ("XLE 10/20 trend"), type trend, params fast 10 / slow 20, status **promoted** by quality_assurance on 2026-10-29. Backtest: Sharpe 1.684, max drawdown 13.94%, hit rate 64.5%, profit factor 4.87; OOS Sharpe 1.296, OOS max drawdown 6.29%. Validation pass recorded in `validation-2026-10-29.md`. On the trigger tick the desk skipped a new order ("already at target"), so no further scaling occurred.
- **Unrealised result:** Value IDR 172,733.53 vs. cost basis IDR 249,331.42 → **-IDR 76,597.89 (-30.7%)**. Position ~15.0% of NAV.
- **What would close it:** Trend exit = fast (10-bar) crossing below slow (20-bar) SMA. Secondary exits: strategy max-drawdown breach (backtest max drawdown 13.94% already; live loss is beyond that on cost, so this is the active concern), risk limits, or owner discretion to cut the losing position. No automatic stop recorded in snapshot.

## 3. XOM — equities (buy, 0.052635 units)

- **Why open:** Opened by the desk under a promoted strategy: 0.052635 units at IDR 3,270,224.07 (order `ord_mvseyvfn003`, reason "XOM-trend-fast10-slow30: target weight 1.00"). Single fill, notional IDR 172,127.89.
- **Promoted strategy behind it:** `XOM-trend-fast10-slow30` ("XOM 10/30 Trend Crossover"), type trend, params fast 10 / slow 30, status **promoted** by quality_assurance. Backtest: Sharpe 1.600, max drawdown 22.66% (only 2.34 pp headroom to the 25% limit), hit rate 48.5%, profit factor 5.08; OOS Sharpe 2.409, OOS hit rate 90.9%. In-sample hit rate was weak (15.8%) but out-of-sample evidence was strong. Desk skipped on trigger ("already at target").
- **Unrealised result:** Value IDR 174,146.62 vs. cost basis IDR 172,127.89 → **+IDR 2,018.73 (+1.2%)**. Position ~15.1% of NAV.
- **What would close it:** Trend exit = fast (10-bar) crossing below slow (30-bar) SMA. Secondary: drawdown approaching the strategy's 22.66% max-drawdown level (2.34 pp headroom) or a 25% portfolio drawdown kill, risk limits, or owner discretion.

## Strategy linkage summary

| Position | Promoted strategy behind it |
|---|---|
| JPM (equities) | None — finding (see below) |
| XLE (etfs) | `XLE-trend-fast10-slow20` (promoted) |
| XOM (equities) | `XOM-trend-fast10-slow30` (promoted) |

## Findings

1. **JPM has no promoted strategy behind it.** All other open positions trace to a promoted, QA-validated strategy with recorded backtest metrics and a validation report. JPM was created by an office "harness" seed order (`reason: "harness"`) and only has a risk-driven partial trim on record. There is no thesis, no signal logic and no automated exit for it; the ~+285.5% unrealised gain is entirely unmanaged by the desk, and the position now sits at ~20.1% of NAV, slightly over the 20% `maxPositionPct` limit. Recommendation: either adopt an explicit JPM strategy through the promotion pipeline (research → validation → QA sign-off) before further scaling, or realise profits and trim to within the limit now. Until then it should be treated as a manual, out-of-policy holding.

## Open follow-ups

- XLE is the only position carrying a material unrealised loss (-30.7%); assess whether the 10/20 crossover still supports holding or whether drawdown discipline should override.
- XOM's promoted strategy has thin drawdown headroom (2.34 pp to the 25% portfolio kill) given its 22.66% backtest max drawdown — monitor closely.
- Neither promoted strategy produced a new order today (both skipped as "already at target"); positions are stable unless signals fire.
Report.