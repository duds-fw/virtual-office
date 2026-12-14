# Standing Compliance Patrol — 2026-12-14 09:12

Owner: bdc (Broker-Dealer Compliance)  
Source: `state/business-snapshot.json` (date 2026-12-14, generatedAt 1797210748838)

## Snapshot

- Capital: 1,000,000 IDR; NAV 908,844.51; cash 1,047,469.32; gross exposure 684,050.38; net -138,624.81; committed notional 688,787.13.
- Leverage 0.758; drawdown 9.12%; realized PnL -83,470.68; fees 11,643.90; open positions 5; trades today 0.

## Risk limits (all within thresholds)

- `killSwitch`: false.
- Limits: max position 20%, max gross 100%, max leverage 2, max drawdown 25%, max daily loss 5%, max open positions 6, max daily trades 20, min notional 5,000 IDR, max order notional 20%.
- Measured: drawdown 9.12% < 25%; leverage 0.758 < 2; open positions 5 < 6; trades today 0 < 20.

## Orders and refusals

- `refusals`: [] (`refusalCount` 0). Every filled order's `riskApproval.warnings` is empty.
- Five reduce-only "orphan exit" fills executed for strategies no longer promoted (XMRUSD, XOM, NVDA, GLD, IWM); `backingStrategy` null, no warnings. Treated as controlled de-risking, not a breach.
- Decisions: all 8 promoted strategies skipped ("already at target" or "no entry signal").

## Strategy book

- Promoted: 8 (GLD momentum, IWM mean reversion, AAPL trend, XMRUSD mean reversion, GLD momentum +2%, MXNUSD momentum, CAT momentum, EEM mean reversion).
- Demotions recorded: 2 (XMRUSD, GLD +2%), both later re-promoted; current status promoted.
- Research-only candidates with failed validation remain non-promoted; no promoted strategy carries a failed validation.

## Verdict

No compliance breach identified in this snapshot: kill switch off, zero refusals, all risk limits within thresholds. Standing monitoring items: realized loss of 83,470.68 IDR (8.3% of starting capital) with negative net equity; high-turnover promoted strategies (XMRUSD 137%, EEM 111%, IWM 115%); paper/simulated trading only, no live broker capital.