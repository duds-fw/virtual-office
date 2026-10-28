# Weekly Artifact Audit — 2026-10-29

QA verification of acceptance criterion `ac_weekly`.

## Artifact

- Relative path: `docs/business-reports/weekly-2026-10-29.md`
- Status: exists and readable
- Publication date (report header): week ending 2026-10-29

## Evidence quoted from the weekly report

- "Net asset value | IDR 1,146,824"
- "Change today | 0.00%" and "Change this week | 0.00%"
- "Realised P&L | IDR 56,296"
- "Fees and costs | IDR 1,156"
- "Peak-to-trough drawdown | 0.01%"
- "Gross exposure 50.0% of NAV (limit 100%)"
- "Leverage 0.50x (limit 2x)"
- "Open positions 3 of 6 · trades today 5 of 20"
- Positions: "JPM ... 0.0375 ... 228,887"; "XLE ... 0.1388 ... 172,128"; "XOM ... 0.0526 ... 172,128"

## Cross-check against `state/business-snapshot.json`

- NAV snapshot 1,146,823.70 IDR vs report IDR 1,146,824 (matches after rounding)
- Realised P&L snapshot 56,295.69 IDR vs report IDR 56,296 (matches after rounding)
- Fees paid snapshot 1,155.51 IDR vs report IDR 1,156 (matches after rounding)
- Positions JPM/XLE/XOM and open-position count 3 agree with the snapshot
- Risk figures and trade count 5 agree with the snapshot risk block
- No discrepancies were identified beyond cent-level rounding

## Handling notes

- Read-only verification; the weekly artifact and snapshot were not modified.
- No secrets or credentials were accessed or disclosed.

## Verdict

ac_weekly: met

The weekly artifact exists at the required relative path, carries publication date week ending 2026-10-29, and its quoted metrics agree with the business snapshot within rounding.