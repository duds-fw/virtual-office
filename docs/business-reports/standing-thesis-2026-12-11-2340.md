# Standing Thesis Refresh — 2026-12-11

- **Task:** task_treba3 | **Owner:** aie (ai_engineer) | **Phase:** Thesis | **Date:** 2026-12-11 23:40 UTC
- **Produced by:** orchestrator (direct; 3 researcher delegations cancelled this tick)

## Strongest candidate now (business-candidates.json, 2026-12-10; 40 evaluated)
The strongest non-promoted candidate by risk-adjusted evidence is **CL-mean_reversion-entry1-period10** (CL/futures, mean_reversion, period=10, entry=1): Sharpe 1.29, total return 8.6%, max drawdown 9.2% — top-ranked among non-promoted names. Runner-up: COMP-mean_reversion-entry2-5-period20 (Sharpe 1.06, return 8.5%, maxDD 1.9%) offers a cleaner drawdown profile. Within the promoted set (5), IWM-mean_reversion-entry1-5-period10 remains the quality anchor (Sharpe 1.48, maxDD 4.4%, hit 57%); XMRUSD-mean_reversion-entry2-period30 (Sharpe 1.09, return 124%, maxDD 23.6%) carries the crypto-native line but with higher drawdown.

**Fact that would change the call:** promote CL-mean_reversion-entry1-period10 only after independent out-of-sample validation confirms the edge survives transaction costs and the CL feed/integrity is clean (GC was previously 0-bar/untradable). Abandon or defer if OOS Sharpe falls below 1.0, drawdown breaches the instrument risk budget, or the futures data shows gaps. No promotion without independent validation; no order opens risk without a promoted strategy.
