# Standing reconciliation — 2026-11-27 12:12 tick

Source: `/home/stocks/state/business-snapshot.json` (date `2026-11-27`, `generatedAt` `1795752730036`). This is a simulated book with no real money.

## Figures verbatim from the snapshot

- Cash: `933411.2827094197` IDR
- NAV: `933129.8688008938` IDR
- Gross exposure: `284509.0441257006` IDR
- Open positions: `2` — AAPL buy `0.02179093985297899`, value `142113.81510858733`; GLD sell `0.023709775007278763`, value `142395.22901711328`
- Realised P&L: `-63738.22499143033` IDR
- Fees paid: `6919.480564493683` IDR

## Cash / position / order check

Clear — no cash or position mismatch. Position values sum to the recorded gross (`142113.81510858733 + 142395.22901711328 = 284509.0441257006`). Long minus short is `-281.41390852595`, so cash `933411.2827094197` plus net position value equals the recorded NAV `933129.8688008938` (floating-point rounding only). The cash–NAV gap is the net short position, not a break. All 28 recorded orders have status `filled` and 28 matching fills; no pending or open orders. Open units agree with the fills: AAPL `0.02179093985297899`; GLD `0.022847996072243058 + 0.0008617789350357057 = 0.023709775007278763`.

## Recorded verdict

No cash, settlement or reconciliation verdict with a timestamp exists in this snapshot. The only "verdict" text is a strategy-validation note for `CL-mean_reversion-entry1-5-period10` at `1795372630661` ("Not promoted"), not a cash check.
