# Standing execution-book patrol (2026-12-09 00:00)

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1796834538813, date 2026-12-09).

## Account / risk snapshot (from snapshot)
- NAV: 910,745.92 IDR (cash 912,303.23, gross 274,863.08)
- Net: -1,557.31 IDR; realized PnL -80,532.42; fees paid 9,712.17
- Open positions: 2; leverage ~0.303x; drawdown ~8.93% (limit 25%)
- Trades today: 1/20; kill switch off (not shown on in snapshot fields above, but business_risk indicates off)

## Open positions (what to watch / what I would close)
1. **GLD (etfs), side sell, units 0.021799251923147474, avg 6,385,572.37 IDR, mark 6,340,134.78 IDR, value ~138,210.20 IDR, unrealised +990.51 IDR**
   - Backed by promoted strategy: `GLD-momentum-lookback30-threshold0` (promoted by quality_assurance/out-of-sample-validation history in snapshot). Latest decision from desk: `skipped (already at target)`.
   - What I would close: **nothing now.** Position is small (~15.2% of NAV), within limits, unrealised gain modest; strategy still promoted and desk shows no change signal. Monitor for strategy demotion or target change.

2. **AAPL (equities), side buy, units 0.020978942247826416, avg 6,513,811.90 IDR, mark 6,513,811.90 IDR, value ~136,652.88 IDR, unrealised 0 IDR**
   - Backed by promoted strategy: `AAPL-trend-fast10-slow20` (promoted by quality_assurance). Latest decision: `skipped (already at target)`.
   - What I would close: **nothing now.** Flat/unrealised neutral, within single-instrument and gross limits; no desk action requested. Monitor for trend reversal or risk limit breach.

## What changed / notable (from orders context in snapshot)
- Recent filled orders show GLD/AAPL/XMRUSD rotations tied to promoted strategies; XMRUSD had an orphan-exit event earlier (strategy not promoted at exit time) — currently no XMRUSD open position.
- No refusals reported (refusalCount 0). No new promotions/demotions in this snapshot beyond historical entries shown.

## Conclusion
- **Nothing has changed materially requiring action.** Both open positions are backed by promoted strategies and desk decisions are “already at target / no entry signal”. No risk-limit breaches, no kill switch, trades today well under cap (1/20).
- Patrol action: **hold both positions**; recheck on next scheduled patrol or if desk snapshot shows new decisions/refusals/demotions.
