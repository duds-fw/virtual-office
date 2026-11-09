# Standing Settlement Report — 2026-11-10 02:08

Source: `/home/stocks/state/business-snapshot.json`.

**PASS.** All mechanical invariants hold, unchanged from the 01:15 settlement patrol.

- NAV recon: NAV `942086.5926397454` == cash `803751.6636221852` + net `138334.92901756018`.
- Gross exposure: gross `425638.52843045443` == XOM `137543.38333311654` + NVDA `144443.34539089078` + GLD `143651.79970644714`.
- Net = longs − short GLD short = `138334.92901756018`.
- Orders/fills: 14 orders, all status "filled"; 14 fills; order→fill ids 1:1.
- openPositions `3` matches positions length `3` (XOM, NVDA long; GLD short).
- killSwitch `false`; tradesToday `0`; capital `1000000` IDR.
- realizedPnl `-23689.53655960046` IDR; feesPaid `3275.897250612661` IDR.
- Drawdown `5.79%` within limit `25%`; leverage `0.45` within `2.0`. No variance.
- Open order queue: none pending; all ledger entries are terminal/filled, so no settlement-pending item exists.
- Cash remains `803751.66` IDR, gross `425638.53` IDR (45.18% of NAV), and open value is split XOM `137543.38`, NVDA `144443.35`, GLD `143651.80`.
- Data-integrity exceptions for CL and GC do not create a settlement discrepancy: neither instrument has a cash, order, position or fee entry in the snapshot for this tick.
- Settlement conclusion: no break, no missing fill, no unmatched order, no reconciliation error.

Next actions: continue routine patrols; keep GLD and NVDA/XOM settlement monitoring as usual; escalate only if future reconciliation differs from this baseline. No dispatch or board change is required from this report.