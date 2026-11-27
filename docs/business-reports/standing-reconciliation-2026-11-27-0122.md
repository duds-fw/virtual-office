# Standing settlement reconciliation — 2026-11-27 01:22

VERDICT: CLEAR — no cash or position mismatch; NAV identity has zero residual and 28 orders pair 28 fills 1:1 with no orphans.

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-27, generatedAt 1795742530177).

## Checks

| # | Check | Numbers read from the file | Result |
|---|---|---|---|
| 1 | NAV = cash + position values | nav 933,129.8688008938; cash 933,411.2827094197; net −281.41390852595214 | PASS, difference 0 IDR |
| 2 | Orders vs fills | 28 orders (all `filled`), 28 fills | PASS, 0 unmatched either way |
| 3 | Fee rate | feesPaid 6,919.480564493683; notional 3,459,740.282246842 | PASS, 20.0000 bps |
| 4 | Position values and internal numbers | AAPL, GLD; gross, net, leverage, drawdown | PASS, no valuation mismatch |

## Reconciliation detail

- **NAV identity**: cash + net = 933,411.2827094197 + (−281.41390852595214) = 933,129.8688008938 = nav. Residual 0 IDR.
- **Gross exposure**: sum of |valueIdr| = 142,113.81510858733 + 142,395.22901711328 = 284,509.0441257006 = stated gross. Exact match.
- **Leverage**: gross / nav = 284,509.0441257006 / 933,129.8688008938 = 0.30489758568258585 = account.leverage. Exact match.
- **Drawdown**: (capital − nav) / capital = (1,000,000 − 933,129.8688008938) / 1,000,000 = 0.06687013119910623 = account.drawdownPct. Exact match.
- **Open positions**: 2 = account.openPositions. Match.
- **Fees**: 6,919.480564493683 / 3,459,740.282246842 = 0.002 = 20.0000 bps. Within floating-point error.

No cash or position mismatches detected. All account fields reconcile within floating-point precision. No regression concerns.