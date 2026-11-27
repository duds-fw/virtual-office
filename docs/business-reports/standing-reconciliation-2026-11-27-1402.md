# Standing settlement / cash-integrity patrol — 2026-11-27 14:02

Source: `state/business-snapshot.json` (date `2026-11-27`, `generatedAt` `1795759330042`). Simulated book with no real money.

## Snapshot figures (verbatim)

- Cash: `933411.2827094197` IDR
- NAV: `933129.0555989336` IDR
- Gross exposure: `285331.19010131055` IDR
- Open positions: `2`
- Realised P&L: `-63738.22499143033` IDR
- Fees paid: `6919.480564493683` IDR

## Cash / position / order check

clear — no cash or position mismatch.

Cash plus recorded net (`-282.22711048612837`) equals the recorded NAV; gross exposure is the sum of the two recorded absolute position values (AAPL buy `142524.4814954122`, GLD sell `142806.70860589834`). All 28 orders are `filled` with 28 matching fills and no pending or unfilled orders, so none reserves cash. Final position units match the net filled units per symbol: AAPL `0.02179093985297899` long, GLD `0.023709775007278763` short; `openPositions` 2 matches the two positions listed. Arithmetic agrees to displayed float precision.

## Reconciliation verdict in snapshot

None exists. The snapshot contains no reconciliation or settlement verdict field and no verdict timestamp; only the snapshot `generatedAt` value above is present.

## P&L and fees

As recorded: realised P&L `-63738.22499143033` IDR; fees paid `6919.480564493683` IDR.
