# Standing Portfolio Patrol — 2026-11-20 16:17

**Verdict: CLEAR — no hard-limit breach.** Drawdown, per-position weight, gross exposure, leverage, single-order size and open-position count all sit inside the unchanged limits; the kill switch is off.

Source: `state/business-snapshot.json`, `generatedAt` `1795162630877` (2026-11-20, 08:17:10 UTC). Instrument/tradability context: `state/business-market.json`, `generatedAt` `1795162630862`. Every figure below is read from those files.

## NAV composition (source values)

| Metric | Source value |
|---|---|
| NAV | 931,748.8267951786 IDR |
| Cash | 792,789.663604439 IDR |
| Gross | 418,651.6267074031 IDR (44.93% of NAV) |
| Net | 138,959.1631907396 IDR |
| Leverage | 0.4493 |
| Drawdown | 6.83% (`drawdownPct` 0.06825117320482142) |
| Open positions | 3 |

## Positions (3)

| Symbol | Side | valueIdr | % of NAV | unrealisedPnlIdr |
|---|---|---|---|---|
| AAPL | buy | 138,959.1631907396 | 14.91% | -1,888.2163172140265 |
| GLD | sell | 139,846.23175833176 | 15.01% | 0 |
| IWM | buy | 139,846.23175833176 | 15.01% | 0 |

% of NAV = `valueIdr / account.nav`. Largest single position is GLD and IWM at ~15.01%; none reaches the 20% cap, and they are not tied at the cap. Unrealised P&L is the per-position `unrealisedPnlIdr` field; there is no account-level daily-change field.

Largest single order: `ord_mw0eheuq001`, notional 152,374.02308076035 IDR / NAV 931,748.8267951786 = **16.35%**, computed as `max(order.notionalIdr) / account.nav` rather than read from a dedicated field.

## Promoted-strategy registry — ready

Four strategies carry `status: promoted`. Current `promotedAt` values from source (these advance on each desk run):

| Name (id) | promotedAt |
|---|---|
| XOM trend 10/30 (`XOM-trend-fast10-slow30`) | 1795162630525 |
| GLD 30-Day Momentum (threshold 0) (`GLD-momentum-lookback30-threshold0`) | 1795154863611 |
| IWM Mean Reversion Entry1-5 period10 (`IWM-mean_reversion-entry1-5-period10`) | 1795162630517 |
| AAPL 10/20 trend (`AAPL-trend-fast10-slow20`) | 1795162630511 |

AAPL, GLD and IWM are `tradable: true` in `business-market.json` with no flagged reasons. CL and GC are not tradable, but neither is held.

## Hard limits — UNCHANGED

`risk.limits` restated; none is looser than the standing values. `killSwitch: false`.

- `maxPositionPct` 0.20 (20%)
- `maxGrossExposurePct` 1.0 (100%)
- `maxLeverage` 2
- `maxDrawdownPct` 0.25 (25%)
- `maxDailyLossPct` 0.05 (5%)
- `maxOpenPositions` 6
- `maxDailyTrades` 20
- `minNotionalIdr` 5,000
- `maxOrderNotionalPct` 0.20 (20%)
- `killSwitchFile` `risk-kill-switch`
