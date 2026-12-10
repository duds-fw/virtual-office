# Standing data-integrity patrol

- Date: 2026-12-10
- Task: `task_nf3m2m` (role: da, phase: Research)
- Source: `/home/stocks/state/business-market.json`, `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-candidates.json`

## Market data integrity
- Market date: 2026-12-10 (generatedAt 1796894319174)
- Instruments: 29
- Gaps field: [] (none)
- Per-instrument issues: none (no error/stale/ok=false/gap flags found across 29 instruments)
- Sample shape (AAPL): keys include symbol, market, provider, assetClass, currency, bars(312), from/to, last, returns, missingSessions, longestHole, longestFlatRun, ageDays — schema consistent

## Snapshot consistency
- Snapshot date: 2026-12-10 (generatedAt 1796894608934)
- Key fields present: date, generatedAt, capital, account, positions, orders, fills, risk, strategies, decisions, refusals, refusalCount, promotions, demotions
- Account: NAV 905,990.95 IDR; cash 1,042,013.52 IDR; gross 136,022.57 IDR; net -136,022.57 IDR; openPositions 1; realised -83,470.68 IDR; fees 10,538.37 IDR; leverage 0.1501; drawdownPct 0.0940
- Reconciliation: cash - gross = 905,990.95 IDR == NAV (diff 0.0) — PASS
- Gross matches open position value: GLD short value 136,022.57 IDR == gross 136,022.57 IDR — PASS
- Positions/orders counts: 1 position, 30 orders, 0 refusals — internally consistent
- Anomalies: none detected

## Candidates schema
- Candidates date: 2026-12-10 (generatedAt 1796875163328), menuSize present
- Count: 40 candidates
- Schema issues: none (all records are objects with `symbol`; sample keys include id,symbol,market,provider,currency,type,params,bars,from,to,metrics,checks,passes)
- Issues: none

## Verdict
- **PASS** — market data has no gaps/issues across 29 instruments; snapshot reconciles exactly (NAV = cash - gross); candidates schema consistent (40 records).

## Recommended next action
- Continue next scheduled patrol; no remediation required.
