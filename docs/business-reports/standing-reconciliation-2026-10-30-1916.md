# Standing Reconciliation — 2026-10-30 19:16

- NAV/cash/gross reconciled: NAV 1,616,623.36 = cash 417,499.29 + gross 1,199,124.07.
- Position units vs fills: all 5 symbols reconcile (JPM, XOM, XLE, NVDA, GLD).
- Cash reconstructed from fills + fees: matches account.cash within ~1e-4 IDR.
- **Mismatch: GLD short unrealised PnL sign.** Entry 6,773,711.82 vs mark 6,686,965.51 => expected +3,115.80 IDR, report shows -3,115.80 IDR.
- Other symbols' unrealised PnL (JPM +173,758.95, XOM +1,643.72, XLE +894.84, NVDA -1,881.34) reconcile.
- Net effect vs reported: +6,231.59 IDR swing in position PnL; no cash impact.
