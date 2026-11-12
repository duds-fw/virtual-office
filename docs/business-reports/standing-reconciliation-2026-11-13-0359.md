# Standing Reconciliation — 2026-11-13 03:59

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1794513449904, date 2026-11-13).
**Status: CLEAR — all four checks reconcile within floating-point rounding; no unexplained mismatch.**

## (a) Cash + positions vs NAV
- cash 803,950.4100682868 + net exposure 134,455.6366767005 = **938,406.0467449873** vs reported NAV **938,406.0467449874** (Δ 1e-10).
- The identity uses *signed* exposure. cash + gross 417,257.5926325675 = 1,221,208.0027008543, which exceeds NAV by 282,801.9559558669 = 2 × the GLD short (141,400.97797793348). Definitional (gross counts the short as positive), not a mismatch.
- Ledger cross-check: capital 1,000,000 − realised 36,895.6328383930 − fees 4,407.1988202598 − open-position cost 154,746.7582730606 = 803,950.4100682866 = cash (Δ 2e-13).

## (b) Position value vs units × last price
- NVDA buy 0.042757690342175206 × 3,157,542.75 = 135,009.2351466803 = valueIdr ✓
- GLD sell 0.021305066894913596 × 6,636,964.75 = 141,400.9779779335 = valueIdr ✓
- AAPL buy 0.021790939852978990 × 6,463,575.25 = 140,847.3795079536 = valueIdr ✓
- |value| sum 417,257.5926325674 = `gross` ✓; signed sum 134,455.6366767005 = `net` ✓

## (c) Fills/orders vs positions
18 orders, 18 fills, orderId 1:1, every order `filled`; no orphan fill, no unfilled order.
Net units derived from fills vs open positions:
- NVDA +0.042757690342175204 vs 0.042757690342175206 ✓
- GLD −0.021305066894913596 vs sell 0.021305066894913596 ✓
- AAPL +0.021790939852978990 vs 0.021790939852978990 ✓
- XOM 0, XLE 0, IWM 0 → flat, correctly no position ✓
`openPositions` 3 = 3 positions ✓

## (d) Fees
- Total fill notional (18 fills) = 2,203,599.4101299099 IDR.
- feesPaid 4,407.1988202598 = **0.2000% of notional** (20 bps), exact to 1e-13 ✓

## Derived metrics tied out
leverage gross/NAV 0.4446450383390993 ✓; drawdown 1 − NAV/capital 0.0615939532550126 ✓; unrealised sum −20,291.1215963601 and capital + realised + unrealised − fees = 938,406.0467449871 ≈ NAV ✓

Nothing to clear. No data invented; all figures computed from the snapshot above.
