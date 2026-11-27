# Standing settlement / cash-integrity patrol — 2026-11-27 15:02

Source: `state/business-snapshot.json` (date 2026-11-27, generatedAt 1795762930036). This is a simulated book with no real money.

## Snapshot figures (verbatim)

- Cash: 933411.2827094197
- NAV: 933129.0555989336
- Gross exposure: 285331.19010131055
- Open position count: 2

## Cash / position / order check

Counted entries: 28 orders, 28 fills. All 28 orders are `status: filled`, and each fill references a distinct orderId, so no open or unmatched order remains. The 2 positions (AAPL buy 142524.4814954122, GLD sell 142806.70860589834) sum to gross to displayed precision; long minus short reproduces net -282.22711048612837, and cash + net reproduces NAV.

Verdict: clear — no cash or position mismatch.

## Reconciliation record

None: the snapshot contains no reconciliation verdict and no reconciliation timestamp. (The only "Verdict" string is a strategy-validation note, not a settlement record.)

## Realised P&L and fees (as recorded)

- Realised P&L: -63738.22499143033
- Fees paid: 6919.480564493683
