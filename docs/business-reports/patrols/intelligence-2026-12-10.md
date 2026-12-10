# Intelligence Refresh — 2026-12-10

**Task:** task_1g6et5 (Standing intelligence refresh) | **Owner:** be | **Produced by:** orchestrator (delegation cancelled; executed directly)

## Market snapshot
- Date: 2026-12-10 (generatedAt 1796915319497). Instruments tracked: 29. Gaps reported: 0.
- Data issue: GC (futures) has 0 bars / no integrity verdict (not tradable on evidence). Others have bars (sample: AAPL 312 bars, 2025-09-15→2026-12-09, last 352.27).
- Market coverage spans equities/ETFs/FX/crypto/futures per configured universe.

## Strategy pipeline
| Status | Count | Notes |
|---|---:|---|
| Promoted | 4 | GLD-momentum-lookback30-threshold0; IWM-mean_reversion-entry1-5-period10; AAPL-trend-fast10-slow20; XMRUSD-mean_reversion-entry2-period30 |
| Validated | 0 | — |
| Research | 18 | Candidates under evaluation |
| Retired | 0 | — |

## Book snapshot
- NAV 905,991 IDR | cash 1,042,014 IDR | gross 136,023 IDR (15.0% NAV) | 1 open position.
- Position: GLD sell 0.02098775 @ 6,481,046.25 IDR (value 136,022.57 IDR, unrealised 0). Realised PnL -83,471 IDR, fees 10,538 IDR.
- Risk: drawdown 9.4% (limit 25%), kill switch OFF, trades today 3/20.

## Signals / notes
- Sprint 1 focus: crypto-native revenue line delivery. XMRUSD-mean_reversion-entry2-period30 is promoted (only promoted strategies may open risk).
- Recent desk actions were risk-approved; orphan exits (NVDA/GLD) were reduce-only.
- No new validated candidates this tick; 18 research strategies remain the pipeline.

## Recommendation
- **Hold.** Keep promoted set; do not promote without independent validation. Prioritise validation of research candidates supporting crypto-native line (XMRUSD) while monitoring GC data gap.
