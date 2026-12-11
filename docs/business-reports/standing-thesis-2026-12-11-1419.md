# Standing Thesis Refresh — 2026-12-11 14:19 UTC

**Scope:** `/home/stocks/state/business-candidates.json` (2026-12-11, 1148 evaluated, 5 pass all checks).

**Strongest candidate now:** `GLD-momentum-lookback30-threshold0` (GLD, ETFs, momentum lookback=30 threshold=0) remains the cleanest promoted-grade candidate: passes all criteria (Sharpe 1.28, OOS Sharpe 1.01, 102 trades / 31 OOS trades, max DD 13.9% < 25%). It has the best OOS quality/trade-count balance among passers (vs IWM mean-reversion Sharpe 1.48 but OOS Sharpe only 0.69; AAPL trend OOS 1.29 but lower total return/Sharpe 1.04; XMRUSD mean-reversion higher return but DD 23.6% near limit). It also aligns with a current live book position (GLD short) under a promoted strategy.

**Fact that would change the call:** Invalidate if GLD momentum OOS Sharpe decays below 0.5 or max DD breaches 25% on re-evaluation, or if GLD data integrity turns untradable/suspicious (currently tradable, clean). Also downgrade relative to IWM/AAPL if their OOS Sharpe holds above 1.0 on the next refresh while GLD OOS falls toward the 0.5 gate.
