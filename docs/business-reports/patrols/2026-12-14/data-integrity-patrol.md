# Standing data-integrity patrol — 2026-12-14

Owner: DA (patrol) · Evidence: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/strategies.json`, `/home/stocks/state/business-market.json`, `node business-report.js digest`, `node risk-engine.js report`, `node portfolio.js account`.

## Scope
Data integrity check for snapshot/registry/market consistency. Read-only.

## Evidence
- strategies.json: 25 strategies total; counts = promoted 8, research 17, validated 0, retired 0.
- Snapshot.demotions contains 2 entries (XMRUSD-mean_reversion-entry2-period30 at 1796529489155 by desk-remeasurement, reason "fresh measurement no longer clears promotion criteria: sharpe 0.93 is below 1"; GLD-momentum-lookback30-threshold0-02 at 1796374672008 by quality_assurance, reason "out-of-sample sharpe 0.36 is below 0.5").
- Same two strategies in strategies.json: both `status=promoted`, `reason=None`.
- snapshot.risk keys = [killSwitch, limits, tradesToday] only. Missing: dailyPnlIdr, dailyLossLimitIdr, drawdownPct, grossExposurePctOfNav (present in risk-engine report output, not in snapshot.risk).
- Market: digest reports "No market data gaps (50 instruments)". No trade refusals due to data.
- Positions: GLD sell, IWM buy, MXNUSD sell, CAT sell, EEM buy (5). No XMRUSD open position.

## Findings

1. **HIGH — Demotion/registry split-brain.** Two strategies are recorded as demoted in `snapshot.demotions` but remain `promoted` in `strategies.json` (and are counted as promoted by risk-engine/digest). This is a state inconsistency: demotion was recorded but not applied to the canonical registry. Impact: desk/risk may treat demoted strategies as live/promoted. Affected: XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02.
2. **MEDIUM — dailyPnlIdr missing from snapshot.risk.** The 5% daily-loss limit cannot be computed/audited from the snapshot. Risk-engine enforces limits in code, but the persisted snapshot lacks the field; audit trail incomplete.
3. **MEDIUM — snapshot.risk omits computed risk metrics.** drawdownPct/grossExposurePctOfNav not persisted in snapshot.risk (only in tool output). Reduces snapshot self-sufficiency for audit.
4. **LOW — Duplicate GLD strategy IDs.** Two promoted GLD momentum strategies exist (different ids/params); one is demoted-in-snapshot but promoted-in-registry. Potential for ambiguous position backing.
5. **INFO — Market data clean.** No gaps reported across 50 instruments; no data-driven refusals.

## Verdict
**FAIL (data integrity).** Demotion recorded in snapshot but not applied to strategies.json (split-brain). Daily-loss audit field missing from snapshot.risk. Remediation: apply demotion to registry (or remove stale demotion record) so one source of truth; persist dailyPnlIdr in snapshot.risk.
