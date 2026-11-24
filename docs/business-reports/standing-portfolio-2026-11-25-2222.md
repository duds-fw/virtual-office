# Standing portfolio patrol — 2026-11-25 22:22

Sources: `state/business-snapshot.json` (generatedAt 1795558929848) and `state/business-market.json` (generatedAt 1795558929825).

## Book
- Start capital: 1,000,000 simulated IDR.
- NAV: 928,144.25 IDR. Cash: 933,411.28 IDR.
- Gross: 282,488.57 IDR (30.44% of NAV). Net: -5,267.03 IDR (-0.57% of NAV).
- Leverage: 0.3044, against cap 2.
- Realised P&L: -63,738.22 IDR. Fees paid: 6,919.48 IDR.
- Drawdown: 7.19%, against cap 25%. No kill switch; tradesToday 0.

## Exposure by family and open positions
- Equities: 138,610.77 IDR, 14.93% of NAV.
  - AAPL buy 0.02179094 units, 138,610.77 IDR (14.93% of NAV), unrealised -2,236.61 IDR.
- ETFs: 143,877.80 IDR, 15.50% of NAV.
  - GLD sell 0.02370978 units, 143,877.80 IDR (15.50% of NAV), unrealised +1,038.57 IDR.
- Open positions: 2, against cap 6. Largest single position 15.50% of NAV, against cap 20%.

## Risk — one
- Data integrity threat: NVDA moved 31.48% in one day (0.31482514140046214) on 2026-11-23, above the 30% stocks cap (`maxMoveLimitPct` 0.3). Market file flags `tradable: false` with reason "move of 31.5% on 2026-11-23 is beyond what a stocks can do". This is a market-data integrity exception, not a book limit breach.

## Opportunity — research only, not a trade
- GLD 30-bar momentum is promoted with out-of-sample Sharpe 1.012 over 25 trades and out-of-sample max drawdown 9.74% (301 bars). GLD last 333.02, 1-day +3.14%, 20-day -9.46%, `tradable: true`. Observation only; no trade is implied or placed.

## Action inside the mandate
- Continue read-only patrol: re-check risk caps and tradability flags on the next tick; leave the simulated book unchanged.

## Failures
- None. Both permitted state files were read; no order, mutation, or external call was attempted.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
