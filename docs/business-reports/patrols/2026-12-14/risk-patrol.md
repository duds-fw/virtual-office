# Standing risk patrol — 2026-12-14

Owner: RM (patrol) · Evidence: `node risk-engine.js report`, `node portfolio.js account`, `node business-report.js digest`, `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/strategies.json`.

## Scope
Risk state review against hard limits (risk-engine.js). Read-only evidence.

## Risk state

| Metric | Value | Limit | Status | Margin |
|---|---:|---:|---|---:|
| NAV | 908,845 IDR | — | — | — |
| Drawdown | 9.1% | 25% | PASS | 15.9 pp headroom |
| Gross exposure | 684,050 IDR (75.3% NAV) | 100% NAV | PASS | 24.7 pp headroom |
| Leverage (committed) | 0.76x | 2x | PASS | 1.24x headroom |
| Open positions | 5 | 6 | PASS | 1 slot |
| Trades today | 0 | 20 | PASS | 20 |
| One instrument (max) | ~15.2% (GLD 137,873) | 20% NAV | PASS | ~4.8 pp |
| One order | n/a (0 today) | 20% NAV | PASS | — |
| Daily loss (5%) | NOT COMPUTABLE (dailyPnlIdr missing) | 5% | GAP | 0 trades today; no breach evidence |
| Kill switch | off | — | OK | — |

## Limit check (positions)
- GLD (etfs, sell) 137,873 IDR, uPnL +4,430 — within limit.
- IWM (etfs, buy) 136,345 IDR, uPnL -389 — within limit.
- MXNUSD (fx, sell) 136,758 IDR, uPnL -67 — within limit.
- CAT (equities, sell) 136,706 IDR, uPnL -15 — within limit.
- EEM (etfs, buy) 136,368 IDR, uPnL 0 — within limit.

## Findings

1. **HIGH — Demotion/registry split-brain (risk enforcement).** Snapshot.demotions records XMRUSD-mean_reversion-entry2-period30 (desk-remeasurement, sharpe 0.93 < 1) and GLD-momentum-lookback30-threshold0-02 (quality_assurance, OOS sharpe 0.36 < 0.5) as demoted, but `strategies.json` still lists both as `promoted` (reason null). Risk report counts 8 promoted including them. Risk: a demoted strategy may still be treated as promotable/backing-eligible until registry is reconciled. 
2. **MEDIUM — GLD duplicate promoted momentum exposure.** GLD has two promoted momentum strategies in registry (GLD-momentum-lookback30-threshold0, sharpe 1.25; GLD-momentum-lookback30-threshold0-02, demoted-in-snapshot). Open GLD short is 137,873 IDR (15.2% NAV). Single-name limit holds, but duplicate strategy signal creates governance ambiguity about which strategy backs the position.
3. **MEDIUM — Daily-loss 5% cap not auditable from snapshot.** `snapshot.risk` lacks dailyPnlIdr/dailyLossLimitIdr; the hard limit exists in code but the snapshot cannot evidence it. Control gap (no breach today, 0 trades).
4. **LOW — Gross headroom thin.** 75.3% gross with 5 equal-sized positions leaves ~24.7% NAV headroom (roughly 1 more same-sized position) before 100% gross cap. Acceptable but watch.
5. **LOW — Realised P&L negative.** Realised -83,471 IDR, fees 11,644 IDR, net -91,156 IDR incl. fees; drawdown 9.1% within limit.

## Recommended actions (within mandate)
- Reconcile strategies.json status for the 2 demoted strategies (set to demoted/retired per owner policy) so registry matches demotion record; do not promote without re-validation.
- Confirm GLD open position is backed by GLD-momentum-lookback30-threshold0 (not the demoted -02 variant); document backing.
- Add dailyPnlIdr/dailyLossLimitIdr to snapshot.risk in risk-engine/desk output so 5% cap is auditable.
- No trading action. No limit raise.

## Verdict
**PASS (limits).** All hard limits pass. Two control gaps (demotion split-brain, daily-loss field missing) require engineering/risk reconciliation; no breach, no owner escalation needed now.
