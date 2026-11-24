# Standing portfolio patrol — 2026-11-25 22:42

Sources: `state/business-snapshot.json`, `state/business-market.json` (generated 1795560129803 / 1795560129784). Simulated IDR only.

## Book

- Start capital: 1,000,000 IDR.
- NAV 928,144.25; cash 933,411.28 (100.57% of NAV).
- Gross 282,488.57 (30.44% NAV); net -5,267.03 (-0.57% NAV); leverage 0.3044 vs 2.0000 cap.
- Realised P&L -63,738.22 (-6.37% of start capital); fees paid 6,919.48.
- Drawdown 7.19% vs 25.00% cap; 2 open positions vs 6; 0 trades today vs 20; kill switch false.

## Exposure by family / open positions

- Equities: AAPL long 138,610.77 (14.93% NAV); unrealised -2,236.61.
- ETFs: GLD short 143,877.80 (15.50% NAV); unrealised +1,038.57.
- No other families open. Caps: maxPositionPct 20.00%, maxOrderNotionalPct 20.00%, minNotional 5,000 IDR.

## Risk (one: market-data integrity)

- NVDA moved +31.4825% on 2026-11-23, above the 30.0000% stocks move cap; market file marks `tradable: false`. CL (30.9% of expected sessions missing) and GC (0 bars, no cached series) are also excluded. No open position in these symbols.

## Opportunity (research only, not a trade)

- 2026-11-23 broad-equity jump: SPY +4.7085% 1d, QQQ +6.9981%, COMP +6.5074%; 20d returns remain negative (-5.6287%, -8.5889%, -7.9475%). GLD +3.1437% 1d / -9.4611% 20d. Research only; no order implied.

## Action inside mandate

- Hold the two open positions, keep the cash buffer, and monitor position/drawdown caps. No state change this tick.

## Failures observed

- Realised loss and fees are booked; drawdown is positive but below cap. Non-tradable series listed above are excluded from the opportunity read.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
