# Standing Reconciliation — 2026-11-13 04:17

Source: `/home/stocks/state/business-snapshot.json`, generatedAt `1794514649922`
(2026-11-12T20:17:29.922Z; local 2026-11-13 04:17), date `2026-11-13`, capital 1,000,000 IDR.
account: nav 938406.0467449874, cash 803950.4100682868, gross 417257.5926325675,
net 134455.6366767005, realizedPnl -36895.632838392994, feesPaid 4407.1988202598195,
openPositions 3. All figures recomputed from the file's own fields; every residual is stated.

## (a) cash + signed net exposure vs reported NAV

signed net = +135009.23514668035 (NVDA long) - 141400.97797793348 (GLD short) + 140847.37950795362 (AAPL long) = 134455.63667670049
cash + net = 803950.4100682868 + 134455.63667670049 = 938406.0467449873
reported nav = 938406.0467449874; residual **1.0e-10 IDR** (1 ulp) — float rounding. CLEAR.
Definitional note: cash + gross = 1221208.0027008543; nav + 2 x short (2 x 141400.97797793348 = 282801.95595586696) = 1221208.0027008544, residual 1.0e-10. Gross counts the short as a positive magnitude, net subtracts it, so cash + gross exceeds NAV by exactly 2 x the short — definitional, not a mismatch.
Cross-check: capital + realizedPnl - fees + net unrealised (-20291.121596360134) = 938406.0467449871 vs nav, residual 3.0e-10.

## (b) ledger: capital - realised loss - fees - open-position cost = cash

1000000 - 36895.632838392994 - 4407.1988202598195 - 154746.75827306062 = 803950.4100682866 vs cash 803950.4100682868; residual **2.0e-10 IDR**. (realizedPnl is signed, so the identity is cash = capital + realizedPnl - fees - net open cost.)
Open cost from the ledger = 1000000 - 36895.632838392994 - 4407.1988202598195 - 803950.4100682868 = 154746.7582730604; from fills = 7769.7516268930995 + 150000 (NVDA long) - 143870.3728617861 (GLD short) + 140847.37950795362 (AAPL long) = 154746.75827306062; residual 2.2e-13. CLEAR.

## (c) each position value vs units x last price

NVDA 0.042757690342175206 x 3157542.75 = 135009.23514668035 = reported; residual ~3e-8
GLD 0.021305066894913596 x 6636964.75 = 141400.97797793348 = reported; residual ~7e-7
AAPL 0.02179093985297899 x 6463575.25 = 140847.37950795362 = reported; residual ~2.5e-7
All <= 1e-6 IDR on values ~1.4e5 (relative <= 7e-12): double rounding of the stored product. Sum = 417257.59263256745 vs reported gross 417257.5926325675, residual 5e-11.
Units from fills: NVDA 0.002367866285849514 + 0.04038982405632569 = 0.042757690342175204 vs 0.042757690342175206 (2e-18); GLD and AAPL one fill each.
Unrealised: NVDA -22760.51648021274 vs -22760.51648021276 (2e-11); GLD +2469.39488385262 vs +2469.394883852626 (6e-12); AAPL 0 vs 0 exact.

## (d) orders vs fills

Orders 18 (lines 50-548); fills 18 (lines 581-768). Every order id appears exactly once as a fill's orderId, and the two id sets are equal: no order without a fill, no fill without an order, no duplicate fill per order. All 18 orders status `filled`, each order's units/priceIdr equal its fill's. Residual 0 (exact). CLEAR.

## Status: CLEAR

No unexplained residual. Worst residual 7e-7 IDR on a ~1.4e5 IDR position value (relative 7e-12); the ledger, NAV and exposure identities all close.
