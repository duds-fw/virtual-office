# Standing Reconciliation Patrol — 2026-11-26 00:12

**Task:** `task_dkrp9e` | **Owner:** fin | **Phase:** Monitoring  
**Source:** `/home/stocks/state/business-snapshot.json` (date `2026-11-25`, generatedAt `1795623129886`, capital `1,000,000 IDR`)

## NAV / Cash / Position Bridge

| Check | Value (IDR) | Result |
|---|---:|---|
| Cash | 933,411.2827094197 | — |
| Long market value (AAPL buy) | 140,646.17896628432 | — |
| Short market value (GLD sell) | 140,661.27626737094 | — |
| Computed NAV = cash + long - short | 933,396.1854083331 | **MATCH** |
| Reported NAV (`account.nav`) | 933,396.1854083331 | **MATCH** |
| Gross = sum(abs position values) | 281,307.45523365526 | **MATCH** (`account.gross` 281,307.4552336553) |
| Leverage = gross/NAV | 0.30138054947223897 | **MATCH** (`account.leverage`) |

## Position / PnL Checks

| Check | Value | Result |
|---|---:|---|
| Open positions count | 2 positions; `account.openPositions=2` | **MATCH** |
| Position unrealised sum | AAPL -201.20054166931698 + GLD 4,255.091505926049 = **4,053.890964256732** | — |
| Reported `account.net` | -15.097301086614607 | **MISMATCH** (delta 4,068.988265343347 vs unrealised sum) |
| Realized PnL / fees | realizedPnl -63,738.22499143033; feesPaid 6,919.480564493683 | Reported only; no independent ledger in snapshot |

## Counts / Metadata

| Field | Count / Value | Note |
|---|---:|---|
| Orders | 28 | All `filled`, market |
| Fills | 28 | 1:1 with orders by inspection |
| Decisions | 7 | 6 skipped, 1 refused (CL data integrity 30.7% missing sessions) |
| Refusals | 0 (`refusalCount=0`) | Consistent |
| Strategies | 13 total; 7 promoted | Promoted: XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, CL-mean_reversion-entry1-period10, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02 |
| Promotions log | 50 entries | **Metadata defect/noise:** repetitive QA promotion records (same strategies repeated many times with near-identical timestamps/reasons). |
| Risk limits | killSwitch false; tradesToday 0; maxDrawdown 25%; daily loss 5% | Present |

## Verdict

**Cash/position/NAV bridge: CLEAR.** Computed NAV matches reported NAV exactly; gross/leverage/open-position counts match.  
**Metadata defect:** `account.net` (-15.097301086614607 IDR) does not equal sum of position `unrealisedPnlIdr` (4,053.890964256732 IDR); investigate net-field semantics. `promotions` contains 50 repetitive entries, indicating logging/dedup defect.