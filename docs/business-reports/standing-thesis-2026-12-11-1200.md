# Standing Thesis Refresh — 2026-12-11 12:00 UTC

- Task: `task_c7d6mo` (role: aie, phase: Thesis)
- Source: `/home/stocks/state/business-candidates.json` (read directly; 40 candidates, 18 symbols), `/home/stocks/state/business-snapshot.json` facts extracted by orchestrator.

## Strongest candidate now

IWM-mean_reversion-entry1-5-period10 (ETFs, IWM, mean reversion, entry 1.5 / period 10) remains the strongest candidate on the current menu by in-sample Sharpe (1.482, Sortino 2.098, total return 20.04%, max drawdown 4.37%, 70 trades, hit rate 57.1%, profit factor 7.65). It offers the best risk-adjusted in-sample profile in the 40-candidate set with controlled drawdown and adequate trade count. Runner-up by Sharpe is CL-mean_reversion-entry1-period10 (Sharpe 1.295) but CL is currently **untradable** (30.8% missing sessions, no cached-series integrity) so it cannot be acted on; it is excluded from consideration until data is clean. GLD-momentum-lookback30-threshold0 (Sharpe 1.275, 102 trades, max DD 13.87%) and GLD-momentum-lookback30-threshold0-02 (Sharpe 1.236) are already promoted and carry the live short book exposure, supporting the momentum thesis but not displacing IWM on risk-adjusted terms.

**Fact that would change the call:** if a fresh remeasurement shows IWM OOS Sharpe below 0.5 or OOS trades below the 10-trade minimum, or if live slippage/fees erode the 4.37% max-DD cushion, demote IWM from "strongest" and prefer the promoted GLD-momentum expression (deeper live/promoted evidence). Also, if CL data integrity is repaired (tradable=true, missing sessions resolved) and CL retains Sharpe > 1.3 with acceptable OOS proof, revisit CL as a futures candidate — but only after data-integrity clearance.

## Book/risk context (reference)
- 5 promoted, 0 validated, 17 research, 0 retired. 2 open positions (GLD short, IWM long). NAV 911,274 IDR, drawdown 8.87%, kill switch off. No promotion or risk-limit change recommended (research-only).
