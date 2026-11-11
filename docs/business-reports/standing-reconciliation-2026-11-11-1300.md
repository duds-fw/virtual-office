# Standing Reconciliation — 2026-11-11 13:00

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-11, generatedAt 1794372937318). Ledger figures taken as read; nothing executed.

## Cash
- Opening capital 1,000,000.00 IDR; cash 662,156.0487484315.
- Rebuilt from fills: 1,000,000 − 1,056,773.5211 buys + 722,488.0931 sale proceeds − 3,558.5232 fees = 662,156.0487484314. Ties (1e-10 float).

## Positions (4 open)
- XOM buy 0.04581348 @ 2,975,353.26 → 136,311.29 (uPnL −19,072.24)
- NVDA buy 0.04275769 @ 3,227,137.54 → 137,984.95 (uPnL −19,784.80)
- GLD sell 0.02130507 @ 6,855,070.86 → 146,047.74 (uPnL −2,177.37)
- AAPL buy 0.02280383 @ 6,334,162.78 → 144,443.17 (uPnL +3,130.19)
- gross 564,787.1529 = Σ values ✓; net 272,691.6664 = longs 418,739.4096 − GLD short 146,047.7432 ✓; NAV = cash + net = 934,847.7151215642 ✓; leverage = gross/NAV = 0.60414883 ✓.
- Cost basis ties to fills: XOM 155,383.52 = 150,000 + 5,383.52; NVDA 157,769.75 = 150,000 + 7,769.75; AAPL 141,312.99 = fill; GLD short proceeds 143,870.37 = fill ✓.

## Realised & fees
- realisedPnl −23,689.5366; rebuilt round trips: GLD −2,374.02, GLD −4,357.64, XLE −18,593.74, IWM +1,635.87 → −23,689.5366 ✓.
- feesPaid 3,558.5232 = 0.2% × 1,779,261.61 total traded notional ✓.
- Unrealised Σ −37,904.2251; identity 1,000,000 − 23,689.5366 − 37,904.2251 − 3,558.5232 = 934,847.7151 = NAV ✓.
- drawdownPct 6.5152285% = (1,000,000 − NAV)/1,000,000 ✓.

## Verdict
**CLEAR — every ledger figure ties out.** Risk within limits: leverage 0.604≤2, gross 60.4%≤100%, largest position 15.6%≤20%, 4≤6 open, tradesToday 0≤20, kill switch off.

Does not tie (not ledger, no cash impact): strategy `metrics.endCapital` (e.g. 1,312,695.10) are backtest results, not live book; `validation.evidence` strings repeat "re-measured on 290/291 bars" ~45× — data hygiene for the desk, not a reconciliation break.
