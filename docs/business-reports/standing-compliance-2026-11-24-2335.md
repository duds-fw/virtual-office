# Standing Compliance Patrol — 2026-11-24 23:35 local

**Scope.** Read-only patrol between scheduled intakes. Source: `state/business-snapshot.json`, generated 2026-11-24T15:32:09.825Z (23:32 local). Simulation only — no live trading, no state changes, no orders.

**Verdict: not clean.** Kill switch and every hard limit stand exactly as coded, and current exposure is well inside them. Two record-integrity gaps persist: a live refusal appears only in `decisions` while the refusals ledger is empty, and 16 of 17 risk-opening orders carry no promoted-strategy evidence on the order itself.

## Kill switch and hard limits — verified as coded

| Control | Coded | Required | Status |
|---|---|---|---|
| One instrument / NAV | `maxPositionPct 0.2` | 20% | exact |
| Whole book / NAV | `maxGrossExposurePct 1` | 100% | exact |
| Leverage | `maxLeverage 2` | 2x | exact |
| Drawdown | `maxDrawdownPct 0.25` | 25% | exact |
| One-day loss | `maxDailyLossPct 0.05` | 5% | exact |
| Open positions | `maxOpenPositions 6` | ≤6 | exact |
| Daily trades | `maxDailyTrades 20` | ≤20 | exact |
| One order / NAV | `maxOrderNotionalPct 0.2` | 20% | exact |
| Kill switch | `false`, file `risk-kill-switch` | off unless file set | armed, off |

No limit is looser than required. Extra `minNotionalIdr 5000` is stricter, not a relaxation.

**Headroom now:** NAV 928,144.25; gross 282,488.57 = 30.44% of NAV; leverage 0.3044; drawdown 7.19%; largest position GLD short 143,877.80 = 15.50% of NAV; 2 open positions; 1 trade today. The snapshot exposes no same-day P&L field, so 5% one-day-loss headroom cannot be measured here — the limit itself is intact. Historical worst measured post-order values were gross/leverage 0.7496, 5 open positions, 3 trades that day, and order size 15.01% of NAV; all inside limits.

## Orders

No new orders this tick — all seven decisions are `skipped` (6) or `refused` (1). Ledger holds 28 filled orders with 28 matching fills; last fill was 2026-11-24T02:32:47Z, roughly 13 hours before the snapshot.

Of 28 orders, 11 are `reduceOnly` exits (no backing strategy required) and 17 open or add risk. **Only 1 of those 17 carries a promoted-strategy record:** `ord_mwu2xtwj001` (GLD sell, 5,070.14, 0.55% NAV), backed by `GLD-momentum-lookback30-threshold0`, promoted 2026-11-20T06:07:43Z by out-of-sample-validation. `ord_mwn41qbt001` also carries backing but is a reduce-only IWM exit.

**Gap — 16 risk-opening orders have neither `backingStrategy` nor `strategyId`**, despite naming a strategy in `reason`: IWM buys `mwokutsg007`, `mwlnh9en003`, `mw4fm4yh011`; GLD sells `mwokutrj005`, `mw2yqwl6007`, `mw0ehexn003`, `mvy7m2nz005`; AAPL buys `mwd8hwod005`, `mw9t6cic001`; XOM buys `mwg5m68m001`, `mw1i3kdg001`, `mvy7m2mj003`; NVDA buys `mw4fm4wv009`, `mvy7m2pa007`; XLE buys `mw2yqwjq003`, `mvy7m2kv001`. All predate this intake, so current practice looks compliant, but promotion status at execution cannot be evidenced from those order records. Both currently open positions *do* map to promoted strategies (`AAPL-trend-fast10-slow20`, `GLD-momentum-lookback30-threshold0`), so live risk is backed. The GLD short of 0.023710 units is the sum of unbacked `ord_mwokutrj005` (0.022848) and backed `ord_mwu2xtwj001` (0.000862).

## Refusals — ledger failure

`decisions` contains one refusal: `CL-mean_reversion-entry1-period10` / CL, reason "data integrity: 30.9% of expected sessions missing". It has no rule field and no time field. It is **absent from `refusals` (`[]`) and `refusalCount` is 0** — exactly the decisions-only case that must not be hidden.

Four more refusals exist inside strategy validation records, all at 2026-11-24T15:32:09Z: JPM-entry1-5-period10 "sharpe 0.55 is below 1" (.527Z); XLE-fast10-slow20 "out-of-sample sharpe -0.75 is below 0.5" (.543Z); XOM-fast10-slow40 "out-of-sample sharpe 0.32 is below 0.5; 24 trades is below 30" (.570Z); XOM-fast15-slow20 "out-of-sample sharpe -0.10 is below 0.5" (.586Z). None is in the refusals ledger, and each sits under `validation.result: "pass"` with status `research` — internally contradictory. No refusal record anywhere carries instrument, rule, reason **and** time together.

## Other inconsistencies

- `demotions: []` while 10 strategy records carry non-null `demotedAt` timestamps.
- `promotions` holds 50 entries: ten identical batches of the same five strategies across ~90 minutes (1795528929–1795534329), i.e. repeated promotion events with unchanged reasons rather than idempotent records.

**Bottom line:** no limit breach, no unauthorized new risk this tick, but refusal and strategy-backing evidence are not audit-grade. Simulation only; nothing was changed.
