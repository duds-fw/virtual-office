# Gross Exposure Limit Audit — 2026-10-29

**Acceptance criterion under review:** `ac_limits` — "The book never exceeds the gross exposure limit recorded in business-config.js."

**Verdict for ac_limits: met.**

## Measured from the account block (evidence: business-snapshot.json, account block)

| Field | Value |
|---|---|
| As-of date (post-date) | 2026-10-29 |
| NAV | 1,146,823.70 IDR |
| Cash | 573,680.87 IDR |
| Gross | 573,142.83 IDR |
| Net | 573,142.83 IDR |
| Gross / NAV | 0.4998 (49.98%) |
| Leverage | 0.4998x |
| Drawdown % | 0.000133 (0.0133%) |
| Open positions | 3 |
| Trades today | 5 |

## Limit vs. measured (evidence: business-config.js, RISK block)

| Limit (configured) | Configured value | Measured value | Status |
|---|---|---|---|
| Gross exposure (maxGrossExposurePct) | ≤ 100.0% of NAV | 49.98% of NAV | met |
| Leverage (maxLeverage) | ≤ 2.0x | 0.50x | met |
| Drawdown (maxDrawdownPct) | ≤ 25.0% | 0.013% | met |
| One-instrument (maxPositionPct) | ≤ 20.0% of NAV per instrument | Largest: JPM 19.96% of NAV | met |
| Open positions (maxOpenPositions) | ≤ 6 | 3 | met |
| Daily trades (maxDailyTrades) | ≤ 20 | 5 | met |

## Notes

Largest per-instrument share of NAV is JPM at 228,887.06 / 1,146,823.70 ≈ 19.96%, inside the 20% cap but with negligible headroom (order-level riskApproval already flagged it as near the limit). Gross, leverage and drawdown all sit far below their configured ceilings, with leverage at roughly one quarter of the 2.0x cap and drawdown at 0.013% against a 25% kill threshold. Kill switch reported false in the snapshot risk block. All figures above are taken from the account and risk blocks of the dated snapshot and the RISK constants of business-config.js; no limit was breached on 2026-10-29.
