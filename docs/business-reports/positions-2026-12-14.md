# Position and Portfolio Review — 2026-12-14

**Owner trader:** Execution Trader
**Source:** `/home/stocks/state/business-snapshot.json` (generated 2026-12-14T00:32:28Z)
**Report date:** 2026-12-14

## Portfolio summary

Capital 1,000,000 IDR. NAV 908,844.51 IDR, cash 1,047,469.32 IDR, gross 684,050.38 IDR, net -138,624.81 IDR. Committed notional 688,787.13 IDR, leverage 0.76x (limit 2.0x), drawdown 9.12% (limit 25%), open positions 5 (limit 6). Realised P&L to date -83,470.68 IDR, fees paid 11,643.90 IDR. Total unrealised P&L across the five open positions +3,959.09 IDR. Kill switch off; trades today 0.

## Open positions

### 1. GLD — sell (short) 0.021998 units, etfs
- Entry avg 6,468,857.44 IDR, last 6,267,468.89 IDR, value 137,873.08 IDR, unrealised +4,430.19 IDR (+3.11%).
- Why open: GLD-momentum-lookback30-threshold0 signalled target weight -1.00 (short) and the desk filled at 6,215,689.48 IDR on 2026-12-11; the position has since been held at the target weight.
- Promoted strategy: `GLD-momentum-lookback30-threshold0` (momentum, promoted 2026-12-14T00:32:28Z by quality_assurance; Sharpe 1.25, sortino 1.61, max drawdown 13.9%, hit rate 83.5%, 103 trades). Note this strategy was demoted on 2026-12-11 by desk-remeasurement and re-promoted; the current short is the post-re-promotion position.
- Close triggers: strategy target weight changes sign (buy to flatten), strategy demotion (would be closed as an orphan exit), or a risk-limit breach (drawdown >25%, kill switch, or position >20% of NAV).

### 2. IWM — buy (long) 0.028162 units, etfs
- Entry avg 4,855,237.66 IDR, last 4,841,430.75 IDR, value 136,345.20 IDR, unrealised -388.83 IDR (-0.28%).
- Why open: IWM-mean_reversion-entry1-5-period10 signalled target weight +1.00 (long) and the desk filled at 4,855,237.66 IDR on 2026-12-11.
- Promoted strategy: `IWM-mean_reversion-entry1-5-period10` (mean reversion, promoted 2026-12-14T00:32:28Z by quality_assurance; Sharpe 1.45, sortino 2.07, max drawdown 4.4%, hit rate 56.3%, 71 trades). Earlier IWM positions were closed as orphan exits when this strategy was demoted (2026-12-11); the current long is the re-promoted entry.
- Close triggers: strategy target weight changes sign (sell to flatten), strategy demotion (orphan exit), or a risk-limit breach.

### 3. MXNUSD — sell (short) 148.050649 units, fx
- Entry avg 923.27 IDR, last 923.72 IDR, value 136,758.05 IDR, unrealised -66.93 IDR (-0.05%).
- Why open: MXNUSD-momentum-lookback30-threshold0 signalled target weight -1.00 (short) and the desk filled at 923.27 IDR on 2026-12-12.
- Promoted strategy: `MXNUSD-momentum-lookback30-threshold0` (momentum, promoted 2026-12-12T00:15:26Z by out-of-sample-validation; Sharpe 1.19, sortino 1.72, max drawdown 9.7%, hit rate 73.5%, 98 trades). Never demoted.
- Close triggers: strategy target weight changes sign (buy to flatten), strategy demotion (orphan exit), or a risk-limit breach.

### 4. CAT — sell (short) 0.014025 units, equities
- Entry avg 9,746,136.40 IDR, last 9,747,230.00 IDR, value 136,706.46 IDR, unrealised -15.34 IDR (-0.01%).
- Why open: CAT-momentum-lookback40-threshold0 signalled target weight -1.00 (short) and the desk filled at 9,746,136.40 IDR on 2026-12-12.
- Promoted strategy: `CAT-momentum-lookback40-threshold0` (momentum, promoted 2026-12-12T00:15:26Z by out-of-sample-validation; Sharpe 1.51, sortino 2.24, max drawdown 22.0%, hit rate 75.7%, 70 trades). Never demoted. Note this strategy carries the largest max drawdown of the five (22.0%), close to the 25% account limit.
- Close triggers: strategy target weight changes sign (buy to flatten), strategy demotion (orphan exit), or a risk-limit breach.

### 5. EEM — buy (long) 0.129405 units, etfs
- Entry avg 1,053,804.30 IDR, last 1,053,804.30 IDR, value 136,367.59 IDR, unrealised 0.00 IDR (0.00%).
- Why open: EEM-mean_reversion-entry1-period10 signalled target weight +1.00 (long) and the desk filled at 1,053,804.30 IDR on 2026-12-12 (most recent entry of the five).
- Promoted strategy: `EEM-mean_reversion-entry1-period10` (mean reversion, promoted 2026-12-12T23:06:25Z by quality_assurance; Sharpe 1.14, sortino 1.64, max drawdown 8.8%, hit rate 43.0%, 121 trades). Never demoted. Note the lowest hit rate of the five (43.0%).
- Close triggers: strategy target weight changes sign (sell to flatten), strategy demotion (orphan exit), or a risk-limit breach.

## Orphan check

No open position is orphan. All five carry a `backingStrategy` whose id matches a strategy currently in `promoted` status, with a non-null `promotedAt` and a non-null `promotedBy`. The risk engine's refusal to open an un-promoted strategy is corroborated by the order history, which shows orphan exits for symbols that are no longer held (XMRUSD, XOM, NVDA, and earlier GLD/IWM tranches) being closed with reason "orphan exit: strategy ... is not promoted" and `backingStrategy.id = null`. Those closes left no residual position, so the current book is clean on this axis. Two findings to raise, not blockers: GLD-momentum and IWM-mean_reversion were both demoted and later re-promoted, so the live positions rest on strategies with a demotion in their history; CAT-momentum's 22.0% strategy-level max drawdown sits close to the 25% account drawdown limit.

## Risk headroom

Current drawdown 9.12% against a 25% limit leaves 15.88 percentage points of room. Leverage 0.76x against a 2.0x limit. Gross exposure 75.8% of NAV against a 100% limit. Five of six position slots used. No position exceeds the 20% of NAV cap (each is ~15%). All five positions are within their strategy target weights; none is reduce-only or flagged. The account is not at a kill-switch or daily-loss trigger.