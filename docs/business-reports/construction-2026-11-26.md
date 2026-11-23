# Portfolio construction and strategy review — 2026-11-26

Task: task_z6bli5 (Portfolio construction and strategy review). Sources: `business-snapshot.json` (strategies, book, desk decisions) and `business-candidates.json` (measured shortlist, 41 candidates evaluated, menu size 41).

## What is running and why

Two strategies are actively in the book this week, each backed by a promoted rule and current position exposure:

| Symbol | Strategy (as listed in orders) | Market | Side | Weight % of NAV | Status |
|---|---|---|---|---|---|
| AAPL | AAPL-trend-fast10-slow20 | equities | buy | ~14.66% | Running — position open, strategy referenced in filled orders |
| GLD | GLD-momentum-lookback30-threshold0 | etfs | sell | ~14.49% | Running — promoted strategy, position open |

**Book state (from `business-snapshot.json` date 2026-11-24):**
- NAV: 929,954.26 IDR
- Cash: 928,351.29 IDR (≈70% reserve)
- Gross exposure: 271,052.81 IDR (29.15% of NAV)
- Leverage: 0.29× (well below 2x maximum)
- Drawdown: 7.00% (well below 25% maximum)
- Open positions: 2 / 6
- Trades today: 0 / 20

Two promoted strategies are running: `XOM-trend-fast10-slow30` (validated, clears all five office criteria) and `GLD-momentum-lookback30-threshold0` (cleared compliance policy). A third strategy, `NVDA-mean_reversion-entry1-period20`, is in research but has failed validation (sharpe 0.57 below the 1.00 floor; out-of-sample sharpe −0.63 below the 0.50 floor) and holds no current position.

## What the book should hold next

Hold AAPL and GLD. Both are at their effective target weights (~14.5–14.7% of NAV each), each well within the 20% individual position limit (`maxPositionPct` 0.2). Combined gross exposure of 29.15% is comfortably under the 100% NAV cap. Leverage at 0.29× provides headroom. No position sizing adjustments are required this week; the cash reserve (~70% of NAV) remains available for the next promoted-signal entry.

## What should be retired and why

**CL-mean_reversion-entry1-period10** should be retired.

- The candidate measured in `business-candidates.json` passes all promotion criteria (sharpe 1.20, out-of-sample sharpe 4.09, 46 trades, 11 out-of-sample trades, drawdown 9.17%).
- However, the underlying instrument `CL` is marked `tradable: false` in `business-market.json` with the exact reason `"30.2% of expected sessions missing"` (34 of 112 sessions missing). 
- The office risk limit requires instruments to be tradable before a strategy can be promoted or held. CL fails this limit, so the strategy cannot be deployed regardless of its measured metrics.
- The position was never active in the book (CL has no open exposure), but the candidate should be retired to avoid re-evaluation of an untradeable instrument.

No other currently running strategy fails validation or risk limits. AAPL-trend-fast10-slow20 is actively running and instrument-AAPL is tradable. XMRUSD-mean_reversion-entry2-period30 passes candidate criteria and its instrument is tradable (kraken, not excluded). XOM-trend-fast10-slow30 and GLD-momentum-lookback30-threshold0 are both promoted and holding.

## What the office should research next week

1. **XMRUSD-mean_reversion-entry2-period30** — the only measured candidate that passes all criteria and its instrument (XMRUSD) is tradable (kraken, 721 bars, tradable: true). Next steps in order: register → evaluate → independent validation → promote to simulated trading. It is a crypto-mean-reversion rule and would add diversification to the current equity/ETF book.

2. **NVDA-mean_reversion-entry1-period20** — currently failing validation (sharpe 0.57 below 1.00 floor; out-of-sample sharpe −0.63 below 0.50 floor, re-measured on 290 bars 2025-09-15 to 2026-11-06). Re-measure on the full 290-/300-bar window to determine if a data extension restores the Sharpe above the promotion floor, or if it should be demoted to research.

3. **Re-run the candidate sweep on refreshed bars** (last evaluated 2026-11-20) and re-check the four promoted rules against the shortlist — promotion is not permanent, and out-of-sample Sharpe drift (as seen with XLE and NVDA) can reassert itself.

4. **Demoted research rules:** re-measure any rule still failing after two evaluation windows, with the verdict file as specified. Priority rules: XLE-trend-fast10-slow20 (OOS Sharpe −0.75), XLE-trend-fast10-slow30 (OOS Sharpe −1.34), and NVDA-mean_reversion-entry1-period20 (sharpe 0.57 below floor).

## Checks run

Deliverable only (no desk, risk or strategy code touched), so no business check was required beyond reading the state files and cross-referencing the candidate inventory.