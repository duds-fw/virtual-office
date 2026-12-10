# Standing Settlement Patrol — 2026-12-10 04:49 UTC

Source: `/home/stocks/state/business-snapshot.json` (read-only snapshot).

- NAV: 905,990.95 IDR
- Cash: 1,042,013.52 IDR
- Open positions: 0 (market value sum 0)
- Realised PnL field: null (snapshot); fees paid: 10,538.37 IDR
- Risk: kill switch off; trades today 3/20; drawdown 9.4% (limit 25%)

**Verdict: MISMATCH (cash integrity).** Cash + position market value (1,042,013.52) != NAV (905,990.95); delta = -136,022.57 IDR (~15.0% of NAV). No open positions, so mismatch is cash/NAV accounting (not position marking). Recommend reconciliation of NAV vs cash/realised/fees ledger before new risk is opened.
