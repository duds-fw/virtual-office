# Standing Portfolio — 2026-11-20 (11:17)

Inter-intake patrol. Evidence only: business-snapshot.json and business-market.json (both dated 2026-11-20). Amounts in IDR.

## CAPITAL
NAV 933,543.73; cash 793,349.05 (84.98% of NAV). Initial capital 1,000,000. Realized P&L −59,725.28; fees paid 6,078.29; drawdown 6.65%.

## EXPOSURE
Gross = net = 140,194.68; leverage 0.1502 (15.02% of NAV). One open position: AAPL long, 0.02179 units, value 140,194.68, unrealised −652.70. Orders and fills arrays are recorded; risk.tradesToday = 0.

## ONE RISK
Nearest hard limit: maxPositionPct = 0.20 (20% of NAV, from risk.limits). Largest position is 15.02% of NAV → 75.1% utilisation, ≈4.98 pp headroom. No other recorded limit is nearer (drawdown 6.65% of 25%; open positions 1 of 6).

## ONE OPPORTUNITY
Cash of 793,349.05 is 84.98% of NAV and only 1 of the 6 permitted open positions is used, with tradesToday 0 — recorded, unused capacity. This is a fact, not a signal.

## ONE ACTION
At the next intake, re-pull market data before trusting marks: instrument bars end 2026-11-18 (ageDays 2) and GC shows 0 bars, tradable=false ("no cached series"). Then recompute position utilisation against maxPositionPct.
