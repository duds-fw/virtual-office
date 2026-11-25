# Standing Settlement Reconciliation — 2026-11-26 01:52

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795629129874).

## Account summary
- Capital (base): IDR 1,000,000.00
- NAV: IDR 933,396.19 | Cash: IDR 933,411.28
- Gross exposure: IDR 281,307.46 | Net exposure: IDR -15.10
- Leverage: 0.3014 | Drawdown: 6.66% | Realized P&L: IDR -63,738.22 | Fees paid: IDR 6,919.48
- Open positions: 2

## Reconciliation checks
1. **NAV = cash + net exposure**: 933,411.28 + (-15.10) = 933,396.18 ≈ 933,396.19. OK (rounding < 0.01).
2. **Gross = sum of |position value|**: 140,646.18 (AAPL) + 140,661.28 (GLD) = 281,307.46. OK.
3. **Net = sum of signed position value**: +140,646.18 - 140,661.28 = -15.10. OK.
4. **Position value = units × priceIdr**: AAPL 0.02179094 × 6,454,342.03 ≈ 140,646.18; GLD 0.02370978 × 5,932,628.05 ≈ 140,661.28. OK.
5. **Position units reconcile to fills**:
   - AAPL long 0.02179094 = fill ord_mwd8hwod005 (0.02179094) after offsetting sell/buy 0.02280383 pair. OK.
   - GLD short 0.02370978 = 0.022847996 (ord_mwokutrj005) + 0.000861779 (ord_mwu2xtwj001). OK.
6. **Open-positions count (2) matches positions array length (2).** OK.
7. **Leverage = gross / NAV**: 281,307.46 / 933,396.19 = 0.3014. OK.

## Verdict
No cash/position mismatch detected. All internal invariants (NAV, cash, gross, net, leverage, position units vs fills, open-position count) reconcile within rounding tolerance. No settlement exception to raise. Standing patrol clear.