# Standing Liquidity / Market-Making Patrol — 2026-11-20 14:37

Sources: `business-market.json` (date 2026-11-20, generatedAt 1795156630712); `business-snapshot.json` (date 2026-11-20, generatedAt 1795156630735).

**Verdict:** No spread/limit breach; hard limits UNCHANGED. Worth noting: two standing untradable exclusions (CL, GC) and a uniformly negative 1-day tape across equities/ETFs/indices.

**Integrity / gaps.** Top-level `gaps: []` (market:640). 28 instruments; 26 `tradable: true`, 2 not: `CL` (bars 112, missingSessions 49 — "30.4% of expected sessions missing", market:604–627) and `GC` (bars 0 — "no cached series", market:629–638). Tradable completeness: equities/ETFs/indices bars 299, 10 missing sessions, longestHole 1; FX bars 303, 6 missing, longestHole 2; crypto spot/perp bars 1010, 0 missing. Every `maxMovePct` sits below its `maxMoveLimitPct` (equities/ETFs/indices ≤0.155 vs 0.3; FX ≤0.0256 vs 0.05; crypto ≤0.244 vs 0.5).

**1-day returns (ret1d, liquidity proxy).** 27 instruments carry `ret1d`: 26 negative, 1 positive (EURUSD +0.22%). FX tightest — JPYUSD −0.35% to EURUSD +0.22% (SGDUSD ≈ −0.006%), all |ret1d| < 0.5%. Equities/ETFs/indices uniformly negative — XLE −0.65% (tightest) to AMZN −3.87% (widest), with GOOGL −3.46%, NVDA −3.30%, META −3.27%. Crypto spot/perp −0.67% (SOLUSDT) to −1.71% (BTCUSDT), perp mirrors spot; CL −1.99%. GC has no return (no series).

**Hard limits — UNCHANGED** (snapshot:1107–1118): maxPositionPct 0.2, maxGrossExposurePct 1, maxLeverage 2, maxDrawdownPct 0.25, maxDailyLossPct 0.05, maxOpenPositions 6, maxDailyTrades 20, minNotionalIdr 5000, maxOrderNotionalPct 0.2, killSwitchFile `risk-kill-switch`. Per-instrument `maxMoveLimitPct` (0.3 / 0.05 / 0.5 / 0.2) also UNCHANGED; none loosened. Live state: killSwitch false, tradesToday 2, openPositions 3, leverage 0.449, drawdown 6.83% — all inside limits.
