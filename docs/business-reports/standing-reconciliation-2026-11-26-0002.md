# Standing Settlement Reconciliation — 2026-11-26 00:02

**Verdict: CLEAR (with metadata note)** — cash/NAV/position bridges reconcile exactly; no order/fill mismatch. One metadata defect noted below.

## Source
- `/home/stocks/state/business-snapshot.json`
- `date`: 2026-11-25 | `generatedAt`: 1795622529860
- Capital: 1,000,000 IDR

## Account / NAV Bridge
| Field | Value (IDR) |
|---|---:|
| NAV (`account.nav`) | 933,396.1854083331 |
| Cash (`account.cash`) | 933,411.2827094197 |
| Net exposure (`account.net`) | -15.097301086614607 |
| Gross (`account.gross`) | 281,307.4552336553 |
| Realized PnL | -63,738.22499143033 |
| Fees paid | 6,919.480564493683 |
| Drawdown | 6.660381459166692% (`0.06660381459166692`) |
| Leverage | 0.30138054947223897x |
| Open positions | 2 |

- **NAV check:** cash + net = 933,411.2827094197 + (-15.097301086614607) = **933,396.18540833308** (matches NAV).
- **Gross check:** |AAPL| + |GLD| = 140,646.17896628432 + 140,661.27626737094 = **281,307.45523365526** (matches gross).
- **Net check:** long(AAPL) - short(GLD) = 140,646.17896628432 - 140,661.27626737094 = **-15.09730108662** (matches net).

## Positions (2)
| Symbol | Mkt | Side | Units | Price IDR | Value IDR | Unrealized PnL IDR | %NAV |
|---|---|---|---:|---:|---:|---:|---:|
| AAPL | equities | buy | 0.02179093985297899 | 6,454,342.03 | 140,646.17896628432 | -201.20054166931698 | 15.068% |
| GLD | etfs | sell | 0.023709775007278763 | 5,932,628.05 | 140,661.27626737094 | 4,255.091505926049 | 15.070% |

- Position concentration: both < `maxPositionPct` 20%. Open positions 2/6.

## Orders / Fills Reconciliation
- Orders: **28** entries, all `status: filled`, 28 distinct IDs. **0 open/unsettled**.
- Fills: **28** entries, 28 distinct fill IDs, 28 distinct `orderId`s. **1:1 order↔fill match**, no orphans.
- Largest order: `ord_mw0eheuq001` (GLD buy) notional 152,374.02308076035 IDR = **16.325% NAV** (< `maxOrderNotionalPct` 20%).
- Smallest order: `ord_mw1i3kdg001` (XOM buy) notional 5,383.523802494726 IDR (> `minNotionalIdr` 5,000).
- Worst per-order daily change: `ord_mw4fm4yh011` `dailyChangePct` -0.04851372589834912 (**-4.851%**, < 5% limit).
- `riskApproval.warnings`: `[]` on all 28 orders.

## Risk Controls
- `killSwitch`: false (`killSwitchFile`: "risk-kill-switch"). `tradesToday`: 0 / `maxDailyTrades` 20.
- Limits unchanged: maxPositionPct 0.2, maxGrossExposurePct 1, maxLeverage 2, maxDrawdownPct 0.25, maxDailyLossPct 0.05, maxOpenPositions 6, maxDailyTrades 20, minNotionalIdr 5000, maxOrderNotionalPct 0.2. No loosened limit observed.

## Strategy / Decision State
- Promoted (`status: promoted`): 7 — `XOM-trend-fast10-slow30`, `GLD-momentum-lookback30-threshold0`, `IWM-mean_reversion-entry1-5-period10`, `AAPL-trend-fast10-slow20`, `CL-mean_reversion-entry1-period10`, `XMRUSD-mean_reversion-entry2-period30`, `GLD-momentum-lookback30-threshold0-02`.
- Decisions: 7 (6 skipped, 1 refused: `CL-mean_reversion-entry1-period10` "data integrity: 30.7% of expected sessions missing").
- **Metadata defect:** `decisions` contains a `refused` action for CL, but top-level `refusals` is `[]` and `refusalCount` is `0`. Reconciliation flag only; no order/cash impact.

## Verdict
**CLEAR.** No cash/position/order-fill mismatch. NAV, gross, net, leverage, and sizing checks reconcile to snapshot fields. Flag metadata inconsistency (`refusalCount`/`refusals` vs decision refusal) for desk review.
