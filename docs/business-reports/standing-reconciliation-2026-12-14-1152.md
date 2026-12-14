# Standing Reconciliation — 2026-12-14 11:52

Source: `/home/stocks/state/business-snapshot.json` (date 2026-12-14, generatedAt 1797220349601).

## Account (internal check) — clear
- NAV 908,844.51 = cash 1,047,469.32 + net -138,624.81.
- Gross 684,050.38 = sum of 5 position values (GLD 137,873.08 + IWM 136,345.20 + MXNUSD 136,758.05 + CAT 136,706.46 + EEM 136,367.59).
- Net -138,624.81 = signed sum of the same 5 positions.
- openPositions 5 = positions length 5; drawdown 9.12% = (1,000,000 − 908,844.51)/1,000,000.

## Position vs. fill ledger — MISMATCH (GLD)
GLD recorded position: sell 0.021998207777561337 units (value 137,873.08 IDR), avgPrice 6,468,857.44.
GLD fill ledger net: -0.000693140882647741 units (≈ flat).

Cause: orphan-exit buy fill `fil_mwe95qfj004` (order `ord_mwe95qfj003`, GLD buy 0.021305066894913596 units @ 6,636,964.75 IDR, notional 141,400.98, reduceOnly true, status filled) is present in orders/fills but not reflected in the GLD position. Excluding that fill, GLD net = -0.021998207777561337, matching the recorded position exactly.

Impact: unreconciled GLD exposure of 0.021305066894913596 units / 137,873.08 IDR; cash side of that 141,400.98 IDR exit not verifiable from this snapshot.

## Other positions — clear
- IWM buy 0.028162170059836403 = fill net (buys 0.0856336 − sells 0.0574711).
- MXNUSD sell 148.0506487100936 = single fill.
- CAT sell 0.014025160190045023 = single fill.
- EEM buy 0.12940503951086121 = single fill.

## Conclusion
One mismatch: GLD position is stale relative to the recorded orphan-exit buy fill; reconcile GLD position (and the 141,400.98 IDR cash leg) before the next tick. All other cash/position checks pass.
