# Standing Settlement Patrol — 2026-11-26

- Task: task_ybk9q5 (phase Monitoring, owner fin, estimate 0.25h)
- Snapshot: `/home/stocks/state/business-snapshot.json` (date 2026-11-26, generatedAt 1795640529857)
- Scope: settlement & cash integrity between scheduled intakes (paper book, IDR)

## Cash & NAV
- NAV = 933,396.1854083331
- Cash = 933,411.2827094197 | Net = -15.097301086614607
- NAV = Cash + Net → 933,396.1854083331 = 933,396.1854083331, delta ≈ 0.000000 → OK

## Gross / net exposure
- Gross = 281,307.4552336553 (Σ|position| = 140,646.18 + 140,661.28)
- Net = -15.0973 (long − short)
- Leverage = 0.3014 ≤ limit 2.0; gross ≤ maxGrossExposurePct 1.0

## Positions / P&L / fees
- Open positions = 2 (AAPL buy, GLD sell); positions[] count consistent
- Realised P&L = -63,738.22 | Fees paid = 6,919.48

## Risk state
- Kill switch off; tradesToday 0; drawdownPct 0.0666 ≤ 0.25 limit

## Verdict
- CLEAR within tolerance — no cash or position mismatch detected.
- No order placed.
