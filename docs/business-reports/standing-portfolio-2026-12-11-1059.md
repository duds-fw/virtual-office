# Standing Portfolio Patrol — 2026-12-11 10:59 UTC

Scope: between-intake portfolio patrol (task_1gt1es, po). Sources: /home/stocks/state/business-snapshot.json, /home/stocks/state/business-market.json (2026-12-10).

## Capital
- NAV: 911,274 IDR (tick reference; order risk snapshot ~911,547.63 IDR). Cash: 911,274 IDR. Realised PnL: -83,471 IDR. Fees: 10,824 IDR. Simulated book, 1,000,000 IDR starting capital.

## Exposure
- Gross exposure: 273,468 IDR (30.0% of NAV, limit 100%). 2/6 positions open. Leverage ~0.31x (limit 2x). Trades today 2/20.
- Positions: GLD (etfs, short) 0.021998 units, value 136,734 IDR, uPnL +5,569 IDR; IWM (etfs, long) 0.028162 units, value 136,734 IDR, uPnL 0 IDR. Both at target per desk decisions.

## One risk
- Concentration in two ETF positions (each ~15% NAV) with correlated macro sensitivity; a sharp risk-on/risk-off reversal could hit both sides. Drawdown 8.9% (limit 25%) leaves headroom but the daily-loss limit (5%) is the near binding guard.

## One opportunity
- XMRUSD shows strongest 5d momentum (+38.84%) with a -3.72% 1d pullback (mean-reversion/promoted XMR strategy exists); a validated pullback entry could diversify away from ETF-only exposure, subject to risk-engine check.

## One action
- Keep positions at target; do not add exposure until next desk run confirms signals. If XMR mean-reversion signal fires, route through risk-engine check before any order (no order without promoted strategy + risk approval).