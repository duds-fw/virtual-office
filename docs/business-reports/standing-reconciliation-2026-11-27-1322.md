# Standing settlement / cash-integrity patrol — 2026-11-27 13:22 tick

Source: `state/business-snapshot.json` (date `2026-11-27`, `generatedAt` `1795756930020`). This is a simulated book with no real money.

## Figures verbatim from the snapshot

- Cash: `933411.2827094197` IDR
- NAV: `933129.0555989336` IDR
- Gross exposure: `285331.19010131055` IDR
- Open positions: `2`
- Net: `-282.22711048612837` IDR
- Realised P&L: `-63738.22499143033` IDR
- Fees paid: `6919.480564493683` IDR

## Cash / position / order check

Positions: AAPL buy `142524.4814954122`; GLD sell `142806.70860589834`. Their absolute sum is `285331.19010131054`, matching recorded gross `285331.19010131055` to floating-point precision. Their signed sum is `-282.22711048614`, matching recorded net `-282.22711048612837`; cash plus that net gives `933129.0555989336`, the recorded NAV. Every order in the snapshot has status `filled` — none is pending or unfilled, and no order-level cash obligation is outstanding.

**Verdict: clear — no cash or position mismatch.**

## Recorded reconciliation verdict

None exists. The snapshot contains no reconciliation verdict field, no reconciliation timestamp, and no settlement statement; `generatedAt` `1795756930020` is the snapshot generation time only. The sole occurrence of the word "verdict" is a strategy-promotion note, not a cash reconciliation. No reconciliation figure or timestamp could be independently verified from this file.

Realised P&L and fees are recorded exactly as above; the file provides no separate fee-ledger or settlement record against which to verify them.
