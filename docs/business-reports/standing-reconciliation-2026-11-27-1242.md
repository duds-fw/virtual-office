# Standing reconciliation patrol — 2026-11-27 12:42 tick

Source: `/home/stocks/state/business-snapshot.json` (`date` 2026-11-27, `generatedAt` 1795754530030). This is a simulated book; no real money is involved.

## Recorded figures (verbatim)

- Cash: 933411.2827094197
- NAV: 933129.0555989336
- Gross exposure: 285331.19010131055
- Open positions: 2

## Cash / position / order check

Positions: AAPL 142524.4814954122 (buy) and GLD 142806.70860589834 (sell); recorded net -282.22711048612837. Cash plus that net equals the recorded NAV at displayed precision. All 28 recorded orders have status `filled`, each with a matching fill in `fills`; no open or pending order is recorded to reserve cash. The snapshot contains no cash-ledger movements, so the bridge from `capital.amount` 1000000 through realised P&L and fees to cash cannot be independently verified from this file.

**Verdict: clear — no cash or position mismatch.**

## Reconciliation verdict in snapshot

None exists: no reconciliation or settlement verdict, and no reconciliation timestamp, appears in the snapshot. The only "verdict" string is a strategy-promotion note, not a cash reconciliation.

## P&L and fees (as recorded)

- `realizedPnl`: -63738.22499143033
- `feesPaid`: 6919.480564493683
