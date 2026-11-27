# Standing settlement / cash-integrity patrol — 2026-11-27 13:42

Source: `/home/stocks/state/business-snapshot.json` (date `2026-11-27`, `generatedAt` 1795758130085). Simulated book — no real money.

## Figures verbatim from the snapshot

- Cash: `933411.2827094197`
- NAV: `933129.0555989336`
- Gross exposure: `285331.19010131055`
- Open positions: `2`
- Net: `-282.22711048612837`; leverage: `0.3057789149199403`
- Realised P&L (`realizedPnl`): `-63738.22499143033`
- Fees paid (`feesPaid`): `6919.480564493683`

## Cash / position / order check

Positions are AAPL buy `142524.4814954122` and GLD sell `142806.70860589834`; these are the two counted by `openPositions: 2`, and their marked values correspond to the reported gross exposure. Cash `933411.2827094197` plus net `-282.22711048612837` equals NAV `933129.0555989336`, the expected long/short identity. All 28 recorded orders carry status `filled` and have matching fills; none is open or partially filled, so no order reserves cash outside the marked positions.

**Clear — no cash or position mismatch.**

## Reconciliation verdict

No reconciliation verdict and no reconciliation timestamp are present in the snapshot. The only `verdict` text in the file is a strategy-promotion note, not a settlement check.

## P&L and fees

As recorded above: realised P&L `-63738.22499143033`, fees paid `6919.480564493683`. Unrealised P&L on the open positions is `1677.1019874585725` (AAPL) and `2109.6591673986636` (GLD); no other P&L or fee figure appears in the snapshot.
