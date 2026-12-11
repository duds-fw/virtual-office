# Standing Portfolio Patrol — 2026-12-11 21:49

Scope: standing portfolio patrol. Read business-snapshot.json and business-market.json (selective). Simulated only.

## Capital & exposure
- NAV 911,274.16 IDR (peak 1,000,000; drawdown 8.87%) | cash 911,274.16 IDR | gross 273,468.06 IDR (30.0% of NAV) | net 0 IDR | leverage 0.3062x.
- Realised P&L -83,470.68 IDR | fees 10,824.40 IDR. Open positions 2/6. Trades today 2/20. Kill switch off.
- Positions: GLD short 136,734.03 IDR (15.0% NAV, unrealised +5,569.24 IDR, GLD-momentum-lookback30-threshold0); IWM long 136,734.03 IDR (15.0% NAV, unrealised 0 IDR, IWM-mean_reversion-entry1-5-period10).
- Promoted strategies: 5 (GLD momentum 30d, IWM mean-reversion 10d/1.5σ, AAPL trend 10/20, XMRUSD mean-reversion 30d/2σ, GLD momentum 30d/+2%). Market gaps: none.

## One risk
XMRUSD-mean_reversion-entry2-period30 is promoted but its max drawdown is 23.58% (only 1.42 pts under the 25% ceiling) and the 1d tape is risk-off (crypto -7% to -4%); a further adverse move could push the strategy through the drawdown limit at next revalidation.

## One opportunity
The GLD short is already in profit (+5,569.24 IDR) as GLD fell -4.13% 1d; holding within plan captures the momentum signal while the 20% per-instrument and 5% daily-loss limits cap downside.

## One action
Keep positions as-is (no exit signal, within limits); have risk/engineering emit `dailyPnlIdr` in the snapshot so the 5% daily-loss control becomes auditable (currently unverifiable from state).
