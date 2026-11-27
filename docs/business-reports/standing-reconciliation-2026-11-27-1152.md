# Standing reconciliation — 2026-11-27 11:52

Source: `/home/stocks/state/business-snapshot.json` (`date` 2026-11-27, `generatedAt` 1795751530034). This is a simulated book; no real money is involved.

## Figures (verbatim from snapshot)

- Cash: 933411.2827094197 IDR
- NAV: 933129.8688008938 IDR
- Gross exposure: 284509.0441257006 IDR
- Open positions: 2

## Cash / position / order check

Clear — no cash or position mismatch. NAV equals cash plus signed exposure: 933411.2827094197 + (-281.41390852595214) = 933129.8688008938. The reported net -281.41390852595214 is long AAPL 142113.81510858733 less short GLD 142395.22901711328; those same two position values make up gross 284509.0441257006, and `openPositions` 2 matches the two position records. Every order in the snapshot is `filled` and has a matching fill record, so none reserves cash. NAV also ties to capital 1000000, realised P&L -63738.22499143033, fees 6919.480564493683 and unrealised P&L 1266.4356006336873 + 2521.138756183727, to floating-point precision.

## Reconciliation verdict

None exists in the snapshot. No reconciliation or settlement verdict, and no timestamp for one, is recorded there. The `checkedAt` values present are per-order risk approvals, and the `validation` verdicts concern strategy promotion, not cash reconciliation.

## Realised P&L and fees (as recorded)

- `realizedPnl`: -63738.22499143033 IDR
- `feesPaid`: 6919.480564493683 IDR

Simulated book — no real money.
