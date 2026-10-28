# Reconciliation Report — 2026-10-28

Source: `/home/stocks/state/business-snapshot.json`
Snapshot `date`: 2026-10-28
Snapshot `generatedAt`: 1793146196828 = 2026-10-28 00:09:56.828 UTC
Currency: IDR, from `capital.currency`

## 1. Scope

Every figure comes from that one file; nothing was recomputed from market data. The `strategies[].metrics` block is treated as a research record, not account data. The account was reconciled first, the research record second, and the two compared. Where the record is silent, this report says so rather than estimating.

## 2. Cash and capital base

`capital.amount` = 1,000,000.00 IDR. `account.cash` = 1,000,000.00 IDR. Difference (cash − capital) = 0.00.

Arithmetic: 1,000,000.00 − 1,000,000.00 = 0.00. The capital base is intact: no cash has been added, withdrawn, converted or credited, and with `fills` empty no consideration passed through the account.

## 3. Positions

`positions` is an empty array: no open positions. `account.openPositions` = 0 agrees. There is no symbol, no quantity, no entry price, no market value and nothing to close; market value of open positions is 0.00.

## 4. Market value and net asset value

NAV = cash + Σ market value of open positions = 1,000,000.00 + 0.00 = 1,000,000.00, equal to the recorded `account.nav` of 1,000,000.00. Variance: 0.00.

| Measure | Recorded | Limit in force | Headroom |
|---|---:|---|---:|
| Gross exposure | 0.00 | 100% (`maxGrossExposurePct` 1) | 100% |
| Net exposure | 0.00 | — | — |
| Leverage | 0.00 | 2.00 (`maxLeverage`) | 2.00 |
| Drawdown | 0.00% | 25.00% (`maxDrawdownPct` 0.25) | 25.00 pp |

Every exposure measure is zero because nothing is open: the zeros are forced by the book, not demonstrated by it, and `drawdownPct` 0.00% says nothing about how drawdown would be measured.

## 5. Fees paid

`account.feesPaid` = 0.00 IDR, drawn from 0 fills: `fills` holds no records, so the fee total has no contributing entries. No fill-level fee field exists, so the zero cannot be checked against a fee schedule; the record supports only that no fee was charged because nothing traded.

## 6. Order-to-fill matching

Orders: 0. Fills: 0.

| Check | Result |
|---|---|
| Orders without a matching fill | 0 — there are no orders |
| Fills without a matching order | 0 — there are no fills |
| Unmatched total | 0 |

The check is satisfied trivially and is therefore not evidence of a working execution path. An empty order and fill pair cannot distinguish a book that was never traded from a book whose orders would never be routed, acknowledged or matched to a fill. The record holds no order id, venue, price or fill timestamp, so no step from signal to fill is demonstrated. `risk.tradesToday` = 0 and `risk.killSwitch` = false agree with a book that has never traded; the strategy record was created ten minutes before the snapshot, with no order in between.

## 7. Findings

### F1 — The account and the research record disagree, and the record shows why

Account: 0 orders, 0 fills, 0 positions, realised P&L 0.00, fees 0.00, NAV 1,000,000.00. Research record for `XOM-trend-fast10-slow30` (`status` `research`): 32 trades, end capital 1,455,642.32, return +45.5642%. Gaps: 455,642.32 of end capital, 45.5642 points of return, and 32 research trades against 0 recorded fills.

The +45.5642% is a backtest result over 290 bars, not realised account performance, and must not be reported as such. The strategy was never promoted (`status` `research`; `validation`, `promotedAt`, `promotedBy` null; `decisions` empty), so the account was never meant to carry it.

### F2 — The research record does not partition into its own in-sample and out-of-sample split

| Quantity | In-sample | Out-of-sample | Sum | Full window | Gap |
|---|---:|---:|---:|---:|---:|
| Bars | 203 | 87 | 290 | 290 | 0 |
| Trades | 19 | 12 | 31 | 32 | 1 |
| Wins | 3 | 11 | 14 | 15 | 1 |
| Losses | 16 | 1 | 17 | 17 | 0 |
| Changes | 22 | 14 | 36 | 38 | 2 |
| Turnover | 6,769,799.95 | 3,141,436.22 | 9,911,236.17 | 10,560,898.81 | 649,662.64 |

The bar count ties; the trade, change and turnover counts do not. The full-window block holds one trade, two changes and 649,662.64 of turnover that belong to neither segment.

### F3 — The headline return cannot be produced from the segments

Both segments start from 1,000,000, so the out-of-sample segment is a reset, not a continuation from the in-sample end of 1,183,472.69.

| Composition | End capital | Return | Gap to recorded |
|---|---:|---:|---:|
| Chained: 1,183,472.69 × 1.19537193 | 1,414,690.03 | +41.4690% | 40,952.29 / 4.0952 pp |
| Segment returns added | 1,378,844.62 | +37.8845% | 76,797.70 / 7.6797 pp |
| Recorded | 1,455,642.32 | +45.5642% | — |

Neither composition reproduces the recorded end capital or return. The snapshot holds no equity curve and no dated segment boundary, so the difference cannot be attributed.

### F4 — The out-of-sample profit factor is an artefact of one losing trade

Segment: 11 wins, 1 loss, net profit 195,371.93 (1,195,371.93 − 1,000,000), recorded profit factor 12,815.05. On the standard definition (profit factor = Σ gains ÷ Σ losses, net = gains − losses) that factor solves to gross losses of about 15.25 against gross gains of about 195,387.17.

The number divides by one losing trade worth about 15 units against eleven winners. It measures the size of that loss, not the quality of the edge, and should carry no weight in a promotion judgement. The hit rate moves the same way: 91.67% out-of-sample (11/12) against 46.88% full-window (15/32) and 15.79% in-sample (3/19) — a 75.88 point spread across two halves of one window.

### F5 — `turnoverPct` is not a percentage

`turnoverPct` equals turnover ÷ start capital in every block: 10,560,898.81 ÷ 1,000,000 = 10.5609, 6,769,799.95 ÷ 1,000,000 = 6.7698, 3,141,436.22 ÷ 1,000,000 = 3.1414. Read as percentages the field states 1,056.09%, 676.98% and 314.14%. The name says percent, the value is a multiple of capital; the factor of 100 must be settled at the source.

### F6 — The account and the research record are in units the snapshot never relates

The account is in IDR (`capital.currency` = IDR, base 1,000,000). The strategy metrics carry no currency field, and their turnover figures are stated against a 1,000,000 denominator in the strategy's own unit; the snapshot holds no FX rate. The 455,642.32 gap in F1 is a difference of units, not of performance, and no account figure may be compared with the research end capital as if both were the same money.

### F7 — The risk block was never exercised

`killSwitch` false, `tradesToday` 0, 0 positions against `maxOpenPositions` 6, 0 orders against `maxDailyTrades` 20. On the 1,000,000 base: max position and max order notional 200,000 IDR each, minimum order 5,000 IDR, daily loss 50,000 IDR, drawdown 250,000 IDR. No limit was tested, no refusal is recorded and `decisions` is empty: configuration, not evidence of a working control.

## 8. Closing

**Reconciled.** Cash against the capital base (variance 0.00); NAV against cash plus market value (0.00); gross, net, leverage and drawdown against an empty book (0.00); fees paid against the fill ledger (0.00 against 0 fills); every order against the fill ledger (0 unmatched); the account against the research record (they disagree, F1 and F6); the research record against itself (F2, F3, F4, F5).

**Not verified, because the record does not contain it.** No custodian, broker or bank statement, so cash is confirmed only against the snapshot's own capital field. No order, acknowledgement or execution record, so the order-to-fill path is untested rather than merely unused, and no fee schedule to check `feesPaid` against. No FX rate or strategy currency (F6). No price marks or equity curve, so the 290-bar return cannot be recomputed. No per-trade ledger for the 32 research trades, so the trade gap (F2), the unreproducible headline return (F3) and the profit-factor artefact (F4) cannot be settled from this file. No dated segment boundary and no risk event log, so refusals, triggers and kill-switch history cannot be checked.

**Boundary.** This reconciliation neither enables nor performs any trading, order routing or capital movement. It read one snapshot file and wrote one report. No order was placed, no fill was recorded, no position was opened or closed and no money moved. The office is not a licensed broker, and this document is a reconciliation of the office's own record, not a regulated statement of account.

