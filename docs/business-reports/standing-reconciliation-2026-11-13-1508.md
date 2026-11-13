# Standing settlement reconciliation — 2026-11-13 15:08

- Cash+positions arithmetic OK: cash 797,005.85 + gross 141,451.84 = NAV 938,457.69.
- Mismatch: GLD buy fill `ord_mwe95qfj003` (141,400.98 IDR, reduceOnly orphan exit) has no corresponding open GLD short position to close — cash spent with no offsetting position.
- NVDA sell fill `ord_mwe95qen001` (135,009.24 IDR) closes the NVDA long; verify residual NVDA units (0.002367 + 0.040390 bought vs 0.042758 sold) reconcile to ~0.
- Action: reconcile GLD orphan fill against cash ledger before next tick.