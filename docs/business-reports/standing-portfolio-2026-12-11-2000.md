# Standing Portfolio Patrol — 2026-12-11 20:00 (office clock)

- Task: `task_7eqsu5` (role: product_owner_product_manager, phase: Review)
- Source: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json` (read-only; 29 instruments, no data-integrity gaps)

## Capital
- NAV 911,274.16 IDR (cash 911,274.16 IDR, net exposure 0). Realised -83,470.68 IDR, fees 10,824.40 IDR.
- Drawdown 8.87% of 25% limit; kill switch off; trades today 2/20.

## Exposure
- Gross 273,468.06 IDR (30.0% of NAV, cap 100%); leverage 0.31x (cap 2x). 2/6 positions open:
  - GLD (etfs) short 0.0220 units @ 6,468,857.44, mark 6,215,689.48, value 136,734.03 IDR, unrealised +5,569.24 IDR.
  - IWM (etfs) long 0.0282 units @ 4,855,237.66, mark 4,855,237.66, value 136,734.03 IDR, unrealised 0.00 IDR.
- Book is hedged (equal long/short notional); per-instrument concentration ~15.0% NAV (limit 20%).

## One risk
- Realised PnL remains negative (-83.5k IDR) on 911k NAV; the book is only hedged-flat because the two legs offset — a one-sided move against either leg hits the 20% per-instrument / 5% daily-loss guardrails before gross limits do.

## One opportunity
- IWM-mean_reversion-entry1-5-period10 (promoted, Sharpe 1.482, DD 4.37%, 70 trades per registry) is the strongest risk-adjusted live rule; keep it running within the risk engine while the 17 research candidates are evaluated.

## One action
- Hold limits and kill switch as-is; no promotion or limit loosening. Continue standing patrols, keep data-integrity watch (no current gaps), and advance only strategies that pass independent validation into simulated trading.
