# Standing Reconciliation — 2026-11-04 01:41

No mismatch: NAV, cash, gross, net, leverage, realized PnL and all four positions reconcile to the fill ledger within rounding, and every filled order has a matching fill with identical units and price.

- Cash reconstructed from six fills: 1,000,000 − 150,000 (XLE) − 150,000 (XOM) + 150,000 (GLD short) − 150,000 (NVDA) − 152,374.02 (GLD close) + 147,336.06 (GLD reopen) − 1,799.42 fees = 693,162.6125, matching account.cash.
- Gross (583,150.45) and net (288,478.34) equal the sum of position values.
- Realized PnL (−2,374.0231) equals the GLD round-trip (152,374.0231 buy less 150,000.00 sell).
- openPositions (4) equals positions length.
- All six orders have a corresponding fill with matching units and priceIdr.
