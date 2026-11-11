# Trade, Position and Cash Reconciliation — 2026-11-11

**Verdict: NOT BALANCED.**

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-11).

## Checklist

- **Cash:** IDR 662,156.05.
- **Positions:** 4 open (XOM buy, NVDA buy, GLD sell, AAPL buy).
- **Market value:** Σ position `valueIdr` = IDR 564,787.15 — reconciles exactly to `account.gross`.
- **Net asset value:** IDR 934,847.72; identity (capital 1,000,000 + realized −23,689.54 + unrealised −37,904.23 − fees 3,558.52) checks out.
- **Fees paid:** IDR 3,558.52.

## Discrepancy

Cash + market value = IDR 662,156.05 + IDR 564,787.15 = **IDR 1,226,943.20**, which does not equal net asset value (**IDR 934,847.72**). **Unreconciled gap: IDR 292,095.49** (~31.3% of NAV).

## Orders vs fills

15 orders, all `filled`; 15 fills; one-to-one `orderId` match, no orphans → orders/fills reconcile.

## Conclusion

The trading book does not balance. The single material discrepancy is the IDR 292,095.49 gap between net asset value and cash-plus-market-value. Which side is wrong could not be determined from this snapshot alone.
