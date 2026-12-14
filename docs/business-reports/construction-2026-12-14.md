# Portfolio construction and strategy review — 2026-12-14

Task: Portfolio construction and strategy review. Sources: `business-snapshot.json` (strategies, book, desk decisions), `business-candidates.json` (measured shortlist), `business-config.js` (limits), `business-market.json` (integrity). Owner: Head of Portfolio Strategy (po).

## What is running and why

Five positions are on the book, one per promoted strategy that carries a live signal, each sized at ~15% of NAV:

| Symbol | Strategy | Market | Side | Value (IDR) | Weight % of NAV | Status |
|---|---|---|---|---:|---:|---|
| GLD | GLD-momentum-lookback30-threshold0 | etfs | sell (short) | 137,873.08 | 15.17% | Running — promoted, re-measured, cleared all five criteria |
| IWM | IWM-mean_reversion-entry1-5-period10 | etfs | buy | 136,345.20 | 15.00% | Running — promoted, re-measured, cleared all five criteria |
| MXNUSD | MXNUSD-momentum-lookback30-threshold0 | fx | sell (short) | 136,758.05 | 15.05% | Running — promoted via compliance, cleared all five criteria |
| CAT | CAT-momentum-lookback40-threshold0 | equities | sell (short) | 136,706.46 | 15.04% | Running — promoted via compliance, cleared all five criteria |
| EEM | EEM-mean_reversion-entry1-period10 | etfs | buy | 136,367.59 | 15.00% | Running — promoted via quality assurance, cleared all five criteria |

No position exceeds the 20% per-instrument cap (RISK.maxPositionPct); the tightest is GLD at 15.17%, leaving 4.83 points of headroom.

**Book state (snapshot date 2026-12-14):**
- NAV: 908,844.51 IDR (peak 1,000,000; drawdown 9.12%)
- Cash: 1,047,469.32 IDR (115.25% of NAV)
- Gross exposure: 684,050.38 IDR (75.27% of NAV)
- Net exposure: -138,624.81 IDR
- Committed notional: 688,787.13 IDR
- Leverage: 0.7579x (limit 2.0x)
- Open positions: 5 / 6
- Trades today: 0 / 20
- Realized PnL: -83,470.68 IDR; fees 11,643.90 IDR

**Desk decisions this cycle:** all eight promoted strategies were evaluated and skipped — seven on "already at target" (GLD, IWM, GLD-02, MXNUSD, CAT, EEM) and one on "no entry signal" (AAPL, XMRUSD). No orders were placed, so no new risk was added this week.

**Promoted strategy scorecard (from `business-candidates.json`, 2026-12-14):**

| Strategy | Sharpe | Sortino | Return | Max DD | Trades | OOS trades | OOS Sharpe | Status |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| GLD-momentum-lookback30-threshold0 | 1.250 | 1.610 | 0.463 | 13.9% | 103 | 32 | 0.909 | Promoted |
| IWM-mean_reversion-entry1-5-period10 | 1.452 | 2.068 | 0.196 | 4.4% | 71 | 22 | 0.605 | Promoted |
| AAPL-trend-fast10-slow20 | 1.033 | 1.149 | 0.242 | 12.4% | 43 | 14 | 1.283 | Promoted |
| XMRUSD-mean_reversion-entry2-period30 | 1.086 | 0.749 | 1.241 | 23.6% | 84 | 30 | 1.370 | Promoted |
| GLD-momentum-lookback30-threshold0-02 | 1.210 | 1.522 | 0.432 | 13.9% | 99 | 30 | 0.650 | Promoted |
| MXNUSD-momentum-lookback30-threshold0 | 1.188 | 1.716 | 0.119 | 9.7% | 98 | 20 | 4.227 | Promoted |
| CAT-momentum-lookback40-threshold0 | 1.513 | 2.245 | 0.836 | 22.0% | 70 | 18 | 2.926 | Promoted |
| EEM-mean_reversion-entry1-period10 | 1.139 | 1.638 | 0.239 | 8.8% | 121 | 36 | 1.074 | Promoted |

All eight clear the five promotion criteria (sharpe ≥ 1, OOS sharpe ≥ 0.5, trades ≥ 30, OOS trades ≥ 10, max drawdown ≤ 25%). Two sit close to the 25% drawdown ceiling: XMRUSD at 23.58% (1.42 points of headroom) and CAT at 21.96% (3.04 points). GLD-momentum-lookback30-threshold0-02 was previously refused promotion on a 0.36 OOS Sharpe reading but re-measures at 0.650 and now clears; it is promoted on the current record.

## What the book should hold next

Hold the five open positions at their current ~15% weights. Each is at roughly three-quarters of the 20% per-instrument cap, leaving 4.8–5.0 points of headroom, and none has a rebalancing trigger: weights are inside the 20% cap, gross exposure at 75.27% leaves 24.73 points against the 100% cap, leverage at 0.7579x sits well under the 2.0x ceiling, and only 5 of 6 position slots are used. No new position should be opened this week: AAPL and XMRUSD produced no entry signal, and the other six promoted strategies are already at target. Cash of 1,047,469.32 IDR (115.25% of NAV) is available for the next promoted-signal entry without forcing a sale. No sizing change, rebalance or exit is required; the book is already at its intended construction.

## What should be retired and why

Nothing is retired this week. All eight promoted strategies still clear the five promotion criteria on the 2026-12-14 measurement, and every backing instrument (GLD, IWM, AAPL, XMRUSD, MXNUSD, CAT, EEM) is tradable with current data; `business-market.json` reports an empty gap list and `tradable: true` for all of them. Retirement is reserved for a rule that no longer holds or a risk that no longer fits, not for a quiet week or a single bad print.

Two strategies that stay out of the book and why:

- **GLD-momentum-lookback30-threshold0-02** (promoted, same instrument as GLD): cleared only after re-measurement (OOS Sharpe 0.650 vs the prior 0.36 refusal). It now passes, but it rides the same GLD book as the threshold-0 variant; any GLD exit must be coordinated across both rather than treated as one position.
- **CL-mean_reversion-entry1-period10** (research, futures): passes four of five criteria (sharpe 1.260, max DD 9.2%, 47 trades, OOS Sharpe 3.642) but has only 7 out-of-sample trades against a floor of 10. It is not retired because the rule still measures well; it simply is not promoted yet.

No retirement verdict JSON is written this week. No promoted strategy's rule has stopped holding, and no risk has stopped fitting; XMRUSD (23.58%) and CAT (21.96%) are near but under the 25% ceiling, so they are monitored rather than retired.

## What the office should research next week

1. **XMRUSD drawdown proximity** — at 23.58% against a 25% ceiling, a re-measurement that lifts it over would demote the strategy and force an orphan exit of any XMRUSD position. Re-measure before promoting new risk on it.
2. **CAT drawdown proximity** — at 21.96%, the second-tightest of the promoted set; re-measure on refreshed bars and confirm it holds under the ceiling.
3. **CL mean reversion (futures)** — closest to promotion; needs 10 OOS trades (has 7). Re-measure on the next bar window; if it clears, hand a validation verdict and promote.
4. **Candidate sweep refresh** — 17 research strategies against a 48-strategy menu (2,400 evaluated). Re-run on refreshed bars and re-check the eight promoted rules; promotion is not permanent and out-of-sample Sharpe drift can reassert (as seen with XLE and NVDA).
5. **Data integrity** — all equity/ETF series last bar 2026-12-11 (3 days old, within the 5-day staleness limit); MXNUSD 2026-12-11; XMRUSD 2026-12-12 (2 days). Gaps list empty and all promoted instruments `tradable: true`. Keep the daily patrol running; a stale feed is the single blocker that would stop new risk even with a valid signal.
6. **Turnover** — IWM carries ~115% turnover, EEM ~111%, and XMRUSD ~137%; all are within limits but worth monitoring for cost drag against the 20 bps one-way cost assumption, especially XMRUSD's 137%.

## Checks run

Deliverable only (no desk, risk or strategy code touched). Limits cross-checked against `business-config.js` RISK (max position 20%, max gross 100%, max leverage 2.0x, max drawdown 25%, max daily loss 5%, max open positions 6, max daily trades 20, min notional 5,000 IDR, max order 20%) and the snapshot's measured book. Market integrity from `business-market.json`: 50 instruments, gaps empty, all eight promoted backing instruments tradable. No strategy retired; no verdict file written.}