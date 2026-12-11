# Standing Intelligence Refresh — 2026-12-11 (00:00 context)

## Date/time context
- Snapshot date: 2026-12-11 (generatedAt 1796980721017)
- Market data date: 2026-12-11 (generatedAt 1796980720995)
- Report generated in this tick (orchestrator-written after subagent cancellation).

## Markets that moved most (from business-market.json, notable 1d/5d/20d)
**Largest 1-day movers (ret1d), highlights:**
- Equities/ETFs (risk-off tone on 2026-12-10 closes shown): NVDA -5.46% (1d), XLK -4.15%, GOOGL -3.74%, MSFT -3.56%, QQQ -3.23%, SPY -2.93%, IWM -3.05%, AAPL -3.08%, AMZN -2.97%, JPM -3.04%. META relatively flat (-0.28%).
- Crypto (binance/kraken): BTCUSDT -6.97% (1d) but +8.92% (5d); SOLUSDT -7.01% (1d), +2.40% (5d); ETHUSDT -4.03% (1d), +8.99% (5d); XMRUSD -3.72% (1d) but **+38.84% (5d)** (standout 5d move); BTCUSDT-PERP/ETHUSDT-PERP mirror spot.
- FX mostly small moves; AUDUSD -3.47% (20d) notable among FX.
- Indices: COMP/NDX data age 2 days (last 2026-12-09), small 1d moves shown (+0.16% / +0.60%).
- Tradability notes: CL flagged not tradable (30.8% missing sessions); GC has no cached series (gaps).

**Notable multi-day context:** NVDA shows deep 20d draw (-27.7%) and had a large max-move event (2026-11-23, corroborated). XMRUSD’s +38.8% over 5d is the clearest short-window surge in the set.

## Standing positions (from business-snapshot.json)
- Account (2026-12-11): NAV 911,274 IDR; cash 911,274 IDR; gross exposure 273,468 IDR; net 0; committed notional 279,037 IDR; leverage ~0.306x; realized PnL -83,471 IDR (fees paid ~10,824 IDR); drawdown ~8.87%; open positions: 2.
- Open positions:
  1. **GLD (etfs)** — side **sell** (short), units 0.021998, avg price ~6.4689M IDR, mark ~6.2157M IDR, value ~136,734 IDR, unrealized PnL **+5,569 IDR** (backed by promoted strategy GLD-momentum-lookback30-threshold0 context in recent orders).
  2. **IWM (etfs)** — side **buy** (long), units 0.028162, avg price ~4.8552M IDR, mark ~4.8552M IDR, value ~136,734 IDR, unrealized PnL **0 IDR** (recent fill at mark).
- Recent desk decisions (from snapshot decisions list): GLD and IWM both “already at target”; AAPL/XMRUSD skipped (no entry / no signal); GLD-momentum variant also skipped (already at target). No refusals recorded (refusalCount 0).

## One thing that changed since the last report
- **Cannot be stated with certainty from current files alone** (no prior standing-intel artifact timestamped before 2026-12-11-0000 was read in this tick). **Inferred from current snapshot/market:** the book remains at 2 open positions (GLD short, IWM long) with modest unrealized gain on GLD (+~5.6k IDR) and flat on IWM; risk metrics are contained (drawdown ~8.9%, leverage ~0.31x, no refusals). Market tape shows broad 1d equity/ETF weakness and mixed crypto action with an outsized XMR 5d rally — a notable shift in relative momentum vs prior quiet tape would need a prior report to confirm, but today’s data highlights NVDA/XMR as the clearest movers to watch.

