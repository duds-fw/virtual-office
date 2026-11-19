# Standing Compliance Patrol (2026-11-19)

## Orphaned orders (strategies not promoted — no active trading)

1. ord_mwe95qfj003 — GLD
   - Strategy: GLD-momentum-lookback30-threshold0
   - Reason: "orphan exit: strategy is not promoted"
   - Demotion: OOS Sharpe 0.31 < 0.5 floor
   - Filled: 0.021305066894913596 units @ 6,636,964.75 IDR
   - Notional: 141,400.98 IDR (~15.01% of NAV)
   - Status: Filled but strategy demoted — no new orders from this strategy

2. ord_mwe95qen001 — NVDA
   - Strategy: NVDA-mean_reversion-entry1-period20
   - Reason: "orphan exit: strategy is not promoted"
   - Demotion: Sharpe 0.57 < 1 floor; OOS Sharpe -0.63 < 0.5 floor
   - Filled: 0.042757690342175206 units @ 3,157,542.75 IDR
   - Notional: 135,009.24 IDR (~14.37% of NAV)
   - Status: Filled but strategy demoted — no new orders from this strategy

## Promoted strategies (active, trading)

- IWM-mean_reversion-entry1-5-period10    — status: promoted

## Summary

2 orphaned orders documented. Only IWM mean reversion is currently promoted into active trading. All previously promoted strategies were demoted after failed out-of-sample Sharpe criteria ( Sharpe floors of 0.5 or 1.0 not met).

No compliance exceptions beyond the documented orphaned orders. All current positions and orders are backed by promoted strategies or are flat.