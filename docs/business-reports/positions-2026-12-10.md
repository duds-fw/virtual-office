# Position and portfolio review — 2026-12-10

Source: `/home/stocks/state/business-snapshot.json` (generated 2026-12-10). Desk logic referenced: `business-desk.js` `exitOrphans()` (most recent order per symbol carries the backing strategy; a position whose strategy is not currently promoted is closed reduce-only).

## Portfolio summary

| Metric | Value |
|---|---|
| NAV | 910,746 IDR |
| Cash | 912,303 IDR |
| Gross exposure | 274,863 IDR |
| Net exposure | -1,557 IDR |
| Committed notional | 275,854 IDR |
| Leverage | 0.303x |
| Open positions | 2 (GLD, AAPL) |
| Realized PnL (to date) | -80,532 IDR |
| Fees paid | 9,712 IDR |
| Drawdown | 8.93% (limit 25%) |
| Kill switch | off |

Two open positions, both short-ish in net terms (net exposure slightly negative). Drawdown inside the 25% limit; no kill-switch trip.

## Open positions

### 1. GLD — short (sell)

- Units: 0.0218
- Avg entry (sell): 6,385,572 IDR
- Mark: 6,340,135 IDR
- Value: 138,210 IDR
- Unrealised PnL: **+991 IDR** (+0.71% vs entry)
- Why it is open: the GLD-momentum strategy signalled target weight -1.00 and the desk opened/holds a short to express it. Most recent GLD order `ord_mx9uqtf0007` (filled sell, 2026-12-05) reason `"GLD-momentum-lookback30-threshold0: target weight -1.00"`.
- Backing strategy: **GLD-momentum-lookback30-threshold0** (status `promoted`, promoted by `quality_assurance` on 2026-12-10 re-measurement; Sharpe 1.24, held-out 0.70, 101 trades, 30 held-out, drawdown 13.9%).
- What would close it:
  - Strategy signal reversal: target weight flips from -1.00 to 0 or +1.00 → desk places a buy-to-cover (reduce-only), as in history `ord_mx9uqtdr005` ("target weight changed sign").
  - Strategy demotion: GLD-momentum fails a re-measurement → desk's orphan-exit covers reduce-only (see `ord_mwe95qfj003` precedent).
  - Risk limits: drawdown > 25%, kill switch, or daily loss > 5% would block/force risk-reducing action.

### 2. AAPL — long (buy)

- Units: 0.0210
- Avg entry (buy): 6,513,812 IDR
- Mark: 6,513,812 IDR
- Value: 136,653 IDR
- Unrealised PnL: **0 IDR** (opened at market today; mark equals entry)
- Why it is open: the AAPL-trend strategy signalled target weight 1.00 and the desk bought. Most recent AAPL order `ord_mxfxk0h9001` (filled buy, 2026-12-10) reason `"AAPL-trend-fast10-slow20: target weight 1.00"`, notional 136,653 IDR, backed by promoted strategy in risk approval.
- Backing strategy: **AAPL-trend-fast10-slow20** (status `promoted`, promoted by `quality_assurance` on 2026-12-10; Sharpe 1.07, held-out 1.39, 42 trades, 13 held-out, drawdown 12.4%).
- What would close it:
  - Strategy signal reversal: target weight flips from 1.00 to -1.00 or 0 → desk sells (reduce-only), as in history `ord_mx9uqtga009` ("target weight changed sign").
  - Strategy demotion → orphan exit covers reduce-only.
  - Risk limits (drawdown > 25%, kill switch, daily loss > 5%).

## Finding: positions without a promoted strategy behind them

Checked each open position against the registry using the desk's own rule (most recent order per symbol → strategyId → must be currently `promoted`). **Result: no orphan finding among the two open positions.** Both GLD and AAPL are backed by currently promoted strategies (GLD-momentum-lookback30-threshold0 and AAPL-trend-fast10-slow20). The desk's orphan-exit guard did not fire today (today's decisions are four skips: GLD "already at target", IWM "no entry signal", AAPL "already at target", XMRUSD "no entry signal"; refusal count 0).

Context — promoted strategies with **no** open position today:
- IWM-mean_reversion-entry1-5-period10 (promoted): IWM was exited on a target-weight sign change; desk skipped today ("no entry signal").
- XMRUSD-mean_reversion-entry2-period30 (promoted): XMRUSD was exited (reduce-only) when it was demoted, then re-promoted; desk skipped today ("no entry signal").

Historical orphan exits (already closed, for reference): XMRUSD, IWM, XOM, NVDA, and an earlier GLD position were closed reduce-only when their backing strategies were not promoted. None of these are open now.

## Net effect

The book is long AAPL (136,653 IDR) and short GLD (138,210 IDR) — near market-neutral in notional, consistent with the AAPL trend long + GLD momentum short both being on. Unrealised PnL across the book is +991 IDR (GLD +991, AAPL 0). Realised PnL to date -80,532 IDR with 9,712 IDR fees. No action required; both positions are strategy-backed and within risk bounds. The next close trigger for either is a signal reversal from its promoted strategy or a demotion/risk event.
