# Standing compliance patrol — 2026-12-14 00:10 UTC

Source: `/home/stocks/state/business-snapshot.json` (risk, account, orders).

## Boundary checks
- Live trading: OFF. Real capital: OFF. External publishing: OFF. No real-money broker/credential indicated in snapshot.
- Kill switch: off. No breach flag.

## Risk limits (enforced in code / reported)
- maxPositionPct 20% | maxGrossExposurePct 100% | maxLeverage 2x | maxDrawdownPct 25% | maxDailyLossPct 5% | maxOpenPositions 6 | maxDailyTrades 20 | minNotionalIdr 5000 | maxOrderNotionalPct 20%
- Observed: gross 75.3%, leverage 0.758x, drawdown 9.12%, positions 5, trades today 0 — all within limits.
- Largest order/notional observed in positions ~15.2% NAV (<20%). No order exceeds maxOrderNotionalPct.

## Verdict
**Clear.** Simulated-only boundaries intact; no limit/kill-switch/compliance breach observed.
