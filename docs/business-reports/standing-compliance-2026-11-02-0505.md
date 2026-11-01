# Standing compliance patrol — 2026-11-02 05:05 (IDR book, simulated)

## Scope
Orders, refusals and risk approvals read from `business-snapshot.json`.

## Findings
- 4 positions opened/filled today, all with `riskApproval.warnings: []` and risk engine verdicts recorded.
- Each order ~150,000 IDR (~15% of NAV), below the 20% single-order limit.
- Each position tied to a promoted strategy (`strategyId`/`reason` carries the rule).
- No order opened risk without a promoted strategy behind it.
- No refusals on the desk run (refused count 0).
- Kill switch off; gross exposure 60.1% (limit 100%).

## Verdict
Clear — every order of today carries risk approval, promoted-strategy backing, and stays inside limits. No gap to report.

Filename written: standing-compliance-2026-11-02-0505.md
Verdict: clear
