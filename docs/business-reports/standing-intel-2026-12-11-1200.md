# Standing Intelligence Refresh — 2026-12-11 12:00

**Task:** task_0mvlmn (Standing intelligence refresh) | **Owner:** be | **Phase:** Research
**Produced by:** orchestrator (direct; delegation cancelled) from /home/stocks/state/business-snapshot.json + /home/stocks/state/business-market.json (2026-12-11).

## Market snapshot
- Date: 2026-12-11 (snapshot generatedAt 1797001121449). Instruments tracked: 29. Market gaps reported: none (business-market.json: 29 symbols, 0 integrity issues flagged).
- Data note: market feed carries prices but no changePct field in snapshot export; direction/magnitude vs prior bar not computable from this file alone. Sample prices: AAPL 341.43, MSFT 441.60, NVDA 125.57, AMZN 249.89, GOOGL 271.98, META 649.34, JPM 303.18, XOM 161.01, SPY 703.50, QQQ 632.60.
- Prior data issue (2026-12-10): GC (futures) had 0 bars / no integrity verdict. No new gap flagged today, but GC remains a watch item (no explicit integrity confirmation in export).

## Strategy pipeline
| Status | Count | Notes |
|---|---:|---|
| Promoted | 5 | GLD-momentum-lookback30-threshold0; IWM-mean_reversion-entry1-5-period10; AAPL-trend-fast10-slow20; XMRUSD-mean_reversion-entry2-period30; GLD-momentum-lookback30-threshold0-02 |
| Validated | 0 | — |
| Research | 17 | Candidates under evaluation |
| Retired | 0 | — |

## Standing positions
- NAV 911,274 IDR | cash 911,274 IDR | gross 273,468 IDR (30.0% NAV) | net 0 | 2 open positions.
- GLD sell (notional ~136,734 IDR, 15.0% NAV) — commodity ETF hedge leg.
- IWM buy (notional ~136,734 IDR, 15.0% NAV) — US equity ETF long leg.
- Realised PnL -83,471 IDR, fees 10,824 IDR. Drawdown 8.87% (limit 25%), kill switch OFF, trades today 2/20.

## What changed since last report (2026-12-10)
- Promoted count +1 (4→5): GLD-momentum-lookback30-threshold0-02 added. Research -1 (18→17).
- Open positions 1→2 (added IWM buy alongside existing GLD sell); gross 15.0%→30.0% NAV; net remains hedged (0). NAV 905,991→911,274 IDR (+5,283). Drawdown 9.4%→8.87% (improved). Trades today 3→2.

## Recommendation
- **HOLD / WATCH.** Promoted set grew by one GLD variant; book is hedged but gross doubled — watch concentration in GLD-family strategies (2 promoted GLD variants, 1 GLD position). No new validated candidates; keep research pipeline moving for crypto-native line (XMRUSD) and confirm GC data integrity before any futures risk.
