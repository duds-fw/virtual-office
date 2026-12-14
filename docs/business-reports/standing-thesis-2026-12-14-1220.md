# Standing thesis refresh — 2026-12-14 12:20

Scope: thesis lane refresh between scheduled intakes. Source: `/home/stocks/state/business-candidates.json` (2026-12-14, menuSize 48, evaluated 2400, 40 candidates).

## Strongest candidate now
**CAT-momentum-lookback40-threshold0** (CAT, momentum, lookback 40, threshold 0) is the strongest on the measured shortlist: Sharpe 1.513 (top of 40), max drawdown 21.96% (within 25% ceiling), 70 trades (>=30 floor), params {lookback:40, threshold:0}. It is already promoted in the live promoted set and the desk last marked it "already at target" (short CAT position held; 5d CAT -9.62% aligns with thesis, though unrealised PnL is flat at current entry). Runner-up on risk-adjusted terms is IWM-mean_reversion-entry1-5-period10 (Sharpe 1.452, DD 4.37%, 71 trades) — lower raw Sharpe but far tighter drawdown.

## Fact that would change the call
This call breaks if (1) CAT momentum signal flips positive on a 40-bar lookback (invalidating the short thesis) or (2) out-of-sample Sharpe decays below 0.5 / drawdown breaches 25% on re-measurement — either would warrant demotion/review rather than hold. A CAT rebound that closes above the 40-bar momentum threshold while the position remains short would be the concrete trigger to close and re-evaluate.
