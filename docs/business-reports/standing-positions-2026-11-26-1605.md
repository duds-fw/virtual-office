# Standing execution-book patrol — 2026-11-26 16:05 (office local clock, UTC+8)

Simulated book for the Virtual Stockbroker office. No live trading, no real capital, no order was placed by this report, and nothing here is a claim of broker, investment-adviser or fiduciary status. Every number below is taken from `/home/stocks/state/business-snapshot.json` (snapshot date 2026-11-26, `generatedAt` 1795680195566); no price, signal or order is invented.

## Context

NAV IDR 933,129.87 · cash IDR 933,411.28 · gross exposure IDR 284,509.04 (30.49% of NAV; signed net -IDR 281.41) · 2 open positions · 0 trades today · kill switch **OFF** (`risk.killSwitch: false`). Unrealised P&L +IDR 3,787.57; realised P&L -IDR 63,738.22; fees paid IDR 6,919.48; drawdown 6.69%.

## Open positions

### AAPL — equities — buy

- Units 0.02179093985297899 @ IDR 6,521,692.78 · value IDR 142,113.82 · **15.23% of NAV** · unrealised **+IDR 1,266.44** (+0.14% of NAV).
- **HOLD.** Owning strategy `AAPL-trend-fast10-slow20` (10/20 trend, status `promoted`) logged today's AAPL decision as `skipped — already at target`: no exit signal, so no reason to reduce a position the desk already sized. I would close only if the 10/20 fast/slow crossover flips the target weight sign (the file's own exit vocabulary is "target weight changed sign"). The state file records **no price level, stop or target price for AAPL**, so no numeric trigger can be quoted from it.

### GLD — etfs — sell (short)

- Units 0.023709775007278763 @ IDR 6,005,760.45 · value IDR 142,395.23 · **15.26% of NAV** · unrealised **+IDR 2,521.14** (+0.27% of NAV).
- **HOLD the short.** Both promoted owners — `GLD-momentum-lookback30-threshold0` (lookback 30, threshold 0) and `GLD-momentum-lookback30-threshold0-02` — logged today's GLD decision as `skipped — already at target`; the most recent GLD order on record carries reason `GLD-momentum-lookback30-threshold0: target weight -1.00`, so the short is at the weight the book wants. I would close only if the 30-bar momentum crosses threshold 0 the other way and the target weight changes sign. The state file records **no price level, stop or target price for GLD**, so no numeric trigger can be quoted from it.

Both positions sit under the 20% single-position cap (`maxPositionPct` 0.2); gross 30.49% is under `maxGrossExposurePct` 1; open positions 2 of `maxOpenPositions` 6.

## Desk decisions today

| Strategy | Symbol | Action | Reason |
|---|---|---|---|
| `GLD-momentum-lookback30-threshold0` | GLD | skipped | already at target |
| `IWM-mean_reversion-entry1-5-period10` | IWM | skipped | no entry signal |
| `AAPL-trend-fast10-slow20` | AAPL | skipped | already at target |
| `XMRUSD-mean_reversion-entry2-period30` | XMRUSD | skipped | no entry signal |
| `GLD-momentum-lookback30-threshold0-02` | GLD | skipped | already at target |

Five decisions, all `skipped` — no entry, no exit, no re-size. On record: **28 orders** (every one with `status: filled`) and **28 fills**, so nothing is working or unmatched; **0 refusals** (`refusals: []`, `refusalCount: 0`). `risk.tradesToday` is 0, consistent with a decision-only tick.

## What would have to change for an order on the next tick

One strategy's decision must flip from `skipped` to a target-weight change — AAPL's 10/20 crossover changing sign, GLD's 30-bar momentum crossing threshold 0, or IWM (period 10, entry 1–5) / XMRUSD (period 30, entry 2) firing an entry — **and** risk must approve it: kill switch off (it is), trades today < 20 (now 0), drawdown < 25% (now 6.69%), order notional ≤ 20% of NAV and ≥ IDR 5,000, post-trade position ≤ 20% of NAV and open positions ≤ 6 (now 2).

## Verdict

Hold both positions — AAPL long and GLD short are each at their strategy's target with open gains, no risk gate is binding and no exit signal is recorded — so this tick places no order.

## Source

`/home/stocks/state/business-snapshot.json`: `account` L8–18, `positions` L19–38, `orders` L39–872 (28 entries), `fills` L873–1182 (28 entries), `risk` L1183–1198, `decisions` L2694–2725, `refusals`/`refusalCount` L2726–2727.
