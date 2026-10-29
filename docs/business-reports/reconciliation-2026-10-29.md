# Reconciliation — 2026-10-29

## Ledger vs book

- **Cash (IDR):** 573,680.87
- **Open positions (IDR):**
  - JPM (equities) 231,279.60
  - XLE (ETFs) 172,733.53
  - XOM (equities) 174,146.62
  - **Total positions 578,159.75**
- **Gross market value 578,159.75** — equals the sum of the three position values (no rounding gap).
- **Net asset value 1,151,840.62** = cash + gross (573,680.87 + 578,159.75) — the book ties exactly.
- **Realised P&L (IDR):** 56,295.69
- **Fees paid (IDR):** 1,155.51
- **Leverage:** 0.502x of NAV. **Open positions:** 3 of a 6-position limit.

## Order / fill matching

Five orders recorded, five fills recorded; each order has a fill with the matching `orderId` and identical units and price:

| Order | Side | Symbol | Units | Fill matched |
|---|---|---|---|---|
| ord_mvsew86v015 | buy | JPM | 0.050000 | fil_mvsew86v016 |
| ord_mvsew8ai017 | buy | XLE | 0.058694 | fil_mvsew8ai018 |
| ord_mvseyver001 | buy | XLE | 0.080135 | fil_mvseyver002 |
| ord_mvseyvfn003 | buy | XOM | 0.052635 | fil_mvseyvfn004 |
| ord_mvsg6886001 | sell | JPM | 0.012500 | fil_mvsg6886002 |

Position units were checked against the fills: JPM net 0.050000 − 0.012500 = 0.037500 (recorded 0.037500); XLE 0.058694 + 0.080135 = 0.138829 (recorded 0.138829); XOM 0.052635 (recorded 0.052635). No unmatched or orphaned fill.

## Finding

- **No numerical discrepancy:** cash, positions, market value and NAV agree to the cent, and every order has a matching fill. The only item outside a pure arithmetic tie is JPM now at 20.08% of NAV against a 20.00% cap, but that is a mark-to-market move after a risk-approved reduce-only sell, not a reconciliation break — it is flagged in the risk review.
- **Drawdown** is recorded as 0.0% against a 25% limit; no high-water-mark breach is evident on the current ledger.
- **Recommendation:** no bookkeeping action needed; keep the JPM limit observation on the risk agenda.