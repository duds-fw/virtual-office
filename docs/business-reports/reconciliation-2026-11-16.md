# Trading Book Reconciliation — 2026-11-16

**Verdict: RECONCILED — clean across the executed-trades → positions → cash chain. No discrepancy found.**

Book state (from `/home/stocks/state/business-snapshot.json`, generated 2026-11-16):
NAV 938,368.55 IDR; cash 655,926.73; gross 282,441.81; open positions 2 (AAPL, XOM).
Realised −57,186.75; fees 5,241.61; drawdown 6.16%; gross 30.10% of NAV; leverage 0.301.

Evidence checked (all pass):
1. Cash + gross = NAV → 655,926.73 + 282,441.81 = 938,368.55 ✓ exact.
2. Σ open positions = gross → 141,644.29 + 140,797.52 = 282,441.81 ✓ exact.
3. NAV roll-forward: 1,000,000 − 57,186.75 + 796.91 − 5,241.61 = 938,368.55 ✓ exact.
4. Position basis vs fills: AAPL mark − unrealised = 140,847.38 = fill notional; XOM mark = 140,797.52 = fill notional ✓.
5. Orders/fills: 21 orders all `filled`; 21 fills, all pairs matched; `risk.tradesToday` 0/20; kill switch off; drawdown 6.16% ≤ 25%; per-position 15.1% ≤ 20%; gross 30.1% ≤ 100%; leverage 0.30 ≤ 200%.

Discrepancy: **none** in the trade → position → cash chain.

Flags (reported, not hidden):
- Desk-routed orphan exits (GLD, NVDA) for non-promoted strategies; GLD exit recorded `side: buy` alongside `reduceOnly: true`.
- Realised loss −57,187 IDR (−5.72% of capital) against `maxDailyLossPct` 0.05; kill switch off, `tradesToday` 0.

Market file `/home/stocks/state/business-market.json`: date 2026-11-16, gaps `[]`; all tracked instruments tradable except CL futures (data gap) and GC (no cached series).

Could not measure: per-day realised breakdown to attribute the −57,187; market bar freshness for position marks.
