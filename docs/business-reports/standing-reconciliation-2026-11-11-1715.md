# Standing Reconciliation — 2026-11-11 17:15

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-11, generatedAt 1794388537373). Ledger figures as read; nothing executed.

Cash: opening 1,000,000.00; cash 797,979.9984 = 1,000,000 − 1,056,773.5211 buys + 858,584.2350 proceeds − 3,830.7155 fees (ties).

Positions (3 open): NVDA 0.04275769×3,050,491.18=130,431.96 (−27,337.79); GLD short 0.02130507×6,671,380.32=142,134.20 (+1,736.17); AAPL 0.02280383×6,294,787.62=143,545.27 (+2,232.28). gross 416,111.43=Σ✓; net 131,843.02=longs−short✓; NAV=cash+net=929,823.02✓; leverage=gross/NAV=0.4475✓.

Realised/fees: realisedPnl −42,976.92 = −23,689.54 (prior) − 19,287.38 (XOM round trip)✓; fees 3,830.72=0.2%×1,915,357.76 notional✓; unrealised Σ −23,369.34; identity 1,000,000−42,976.92−23,369.34−3,830.72=929,823.02=NAV✓; drawdown 7.0177%✓.

Verdict: **CLEAR — every ledger figure ties out.** Risk within limits (leverage 0.448≤2, gross 44.8%≤100%, largest pos 15.4%≤20%, 3≤6 open, tradesToday 1≤20, kill switch off). Non-ledger: strategy `metrics.endCapital` are backtest results, not live book.