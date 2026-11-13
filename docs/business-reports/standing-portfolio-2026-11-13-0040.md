# Standing Portfolio Patrol — 2026-11-13 00:40 UTC (later tick)

Simulated-trading research office; not a licensed broker or adviser.

## Sources
- `business-snapshot.json` generatedAt 1794530338630 = 2026-11-13T00:38:58Z (fresh tick; not the 09:19 snapshot).
- `business-market.json` generatedAt 1794530338609; all instruments `tradable: true` except CL (30.7% of expected sessions missing; futures gap needs ALPHAVANTAGE_API_KEY).

## Capital and exposure (IDR)
- NAV 938,406.05 (-6.2% vs 1,000,000 capital); cash 803,950.41 (85.7% of NAV, idle); gross 417,257.59 (44.5% of NAV); net 134,455.64; leverage 0.445.
- Realized PnL -36,895.63; fees 4,407.20; drawdown 6.16% (limit 25%). No limit breached: position pct 15% ≤ 20%, gross ≤ 100%, leverage 0.445 ≤ 2, tradesToday 0 ≤ 20, killSwitch false.
- Open positions: **3 of 6 cap** — NVDA long 135,009 (unrealised -22,760), GLD short 141,401 (+2,469), AAPL long 140,847 (0).
- Change vs morning finding of "two open positions": the file shows 3. The AAPL long was filled 2026-11-12T07:36Z (ord_mwd8hwod005) by AAPL-trend-fast10-slow20, which **is** promoted.

## Risk
- Orphaned positions: NVDA long and GLD short are held by NVDA-mean_reversion-entry1-period20 and GLD-momentum-lookback30-threshold0, both `status: "research"` (demoted by desk-remeasurement 2026-11-10T21:58Z; NVDA-mr failed sharpe 0.57 < 1 and OOS sharpe -0.63 < 0.5). No promoted strategy manages them, and NVDA ret20d is -21.5% — the book's biggest unrealised loss is drifting unmanaged.

## Opportunity
- Two newly promoted strategies (IWM-mean_reversion-entry1-5-period10 and JPM-mean_reversion-entry1-5-period10, promotedAt 2026-11-13T00:38:58Z, validation pass) want to trade but their desk decisions this tick are `skipped: below the notional floor` (minNotionalIdr 5000). Confirming the morning finding — this still holds. Room exists: 3 open vs 6 cap, and 85.7% of NAV is in cash.

## Recommended action
- Desk: exit the NVDA long and GLD short as reduce-only orders (their owning strategies are demoted), then investigate why promoted IWM-mr/JPM-mr size below the 5,000 IDR notional floor (sizing/weight bug) so the promoted book, not the orphaned one, is what the capital is deployed into.
