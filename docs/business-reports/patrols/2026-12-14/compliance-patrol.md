# Standing compliance patrol — 2026-12-14

Owner: BDC (patrol) · Evidence: `node business-report.js digest`, `node risk-engine.js report`, `node portfolio.js account`, `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/strategies.json`, `virtual-office/AGENTS.md` mandate.

## Scope
Boundary and control compliance check. No shell-side trading actions; read-only evidence from recorded state and tool outputs.

## Boundary check

| Boundary | Status | Evidence |
|---|---|---|
| Live trading OFF | PASS | 0 trades today, 0 orders placed; decisions all `skipped`; no broker/live endpoint used. |
| Real capital OFF | PASS | Book is simulated 1,000,000 IDR capital (NAV 908,845 IDR). No real-money credentials/actions. |
| External publishing OFF | PASS | No external publishing action in this tick; reports are local docs under virtual-office/docs/. |
| Not a licensed broker/adviser/fund manager | PASS | AGENTS.md mandate states this; no client-facing advisory output produced. |
| Revenue record is record-only (no funds held/moved) | PASS | Digest: collected 0.01 XMR, spent 0, net 0.01 XMR, 1 subscriber — "confirmed entries only, not a wallet balance; office holds and moves no funds". |

## Control findings

1. **MEDIUM — Registry/demotion split-brain.** Snapshot.demotions records two demotions (XMRUSD-mean_reversion-entry2-period30 by desk-remeasurement, sharpe 0.93 < 1; GLD-momentum-lookback30-threshold0-02 by quality_assurance, OOS sharpe 0.36 < 0.5) but `strategies.json` still shows both as `status=promoted` (reason null). Risk engine/digest still count 8 promoted including them. Control: demotion detected but not fully enforced in registry; governance record inconsistent.
2. **MEDIUM — Daily-loss cap not computable from snapshot.** `snapshot.risk` contains only {killSwitch, limits, tradesToday}; no dailyPnlIdr / dailyLossLimitIdr. The 5% day-loss hard limit exists in risk-engine rules but cannot be evidenced from snapshot alone. 0 trades today, so no breach; control gap remains.
3. **LOW — Duplicate GLD momentum exposure.** Two promoted GLD momentum strategies (GLD-momentum-lookback30-threshold0 and GLD-momentum-lookback30-threshold0-02) target same symbol/direction bias; one is the demoted-in-snapshot entry. Concentration/duplicate-signal risk within limits (single-instrument limit still enforced at 20%).
4. **LOW — Gross exposure headroom thin.** Gross 75.3% of NAV (limit 100%), 5/6 positions. Within limit but limited room for an additional same-sized position.

## Verdict
**PASS (boundaries).** No boundary breach (live trading, real capital, external publishing all OFF). Two MEDIUM control gaps require remediation: (a) reconcile demotion into strategies.json/registry so demoted strategies cannot be treated as promoted, (b) persist dailyPnlIdr/dailyLossLimitIdr in snapshot.risk so the 5% daily-loss cap is auditable.
