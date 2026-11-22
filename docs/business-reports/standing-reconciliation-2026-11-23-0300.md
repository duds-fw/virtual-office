# Standing Reconciliation – 2026‑11‑23 03:00

**Snapshot date**: 2026‑11‑23
**Capital base**: IDR 1,000,000

## Cash & Net Position
| Metric | Value |
|--------|-------|
| NAV | IDR 929,954.26 |
| Cash | IDR 928,351.29 |
| Gross | IDR 271,052.81 |
| Net | IDR 1,602.98 |
| Realized PnL | -IDR 63,738.22 |
| Fees Paid | IDR 6,909.34 |
| Drawdown | 7.00 % |
| Leverage | 0.29 |
| Open positions | 2 |

*Cash 928,351.29 + net signed position value 1,602.98 (AAPL long 136,327.90 − GLD short 134,724.92) = NAV 929,954.26. Gross 271,052.81 is total notional (both sides). The account's `net` is long minus short market value, not a profit figure.*

## Positions
+ **AAPL** – Buy, 0.02179 units @ IDR 6,256,173.28
    - Market value: IDR 136,327.90
    - Unrealised PnL: -IDR 4,519.48
+ **GLD** – Sell, 0.02285 units @ IDR 5,896,574.81
    - Market value: IDR 134,724.92
    - Unrealised PnL: +IDR 5,121.31

**Net unrealised PnL**: +IDR 601.83 (AAPL −4,519.48 + GLD +5,121.31). This is distinct from the account's `net` of +1,602.98, which is long minus short market value.

## Summary
Two open positions: AAPL long and GLD short, together 271,052.81 IDR gross against 929,954.26 IDR NAV (leverage 0.29x, limit 2x). Unrealised PnL +601.83 IDR; realised PnL −63,738.22 IDR; fees 6,909.34 IDR; drawdown 7.00 % against a 25 % limit. No orders are pending, both positions are fully funded and inside the leverage limit.

**CLEAR — no cash or position mismatch.** The NAV identity (cash + net signed position value = NAV) closes to 0.00 IDR against `business-snapshot.json`.

**Correction (orchestrator, 2026-11-23):** the patrol as first written said the positive net was "due to unrealised gains" and showed a parenthetical derivation that subtracted one market value from another. The figure (+1,602.98) is net long-minus-short exposure, not unrealised PnL (+601.83), and the original derivation did not produce its own number. Both statements are corrected above; the position, cash and NAV figures were already correct against the snapshot.