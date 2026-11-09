# Compliance — 2026-11-10 04:18 WIB (2026-11-09 21:18 UTC)

No order was placed on 2026-11-10. The cycle's eight desk decisions were all skips (five "already at target", three "below the notional floor"), the risk engine recorded no refusals, and all 14 orders carried in the snapshot trace to a promoted strategy — so zero orders opened risk without one. Every hard limit in `risk.limits` is measured below its ceiling on both the recorded book and the recorded approvals. Gaps were found, and they are in promotion control rather than in the risk engine: five strategies recorded as `promoted` carry an out-of-sample Sharpe below the 0.5 promotion floor, and in four cases the `validation` note filed beside them states numbers that contradict the `metrics` block in the same snapshot. CL and GC remain quarantined as untradable market data; neither is held, traded or traded by any strategy. This is an internal simulation office with its own rules, not a licensed broker, investment adviser or regulated market participant, and nothing here is a securities, trading or financial-services recommendation.

## 1. Orders placed today, and the hard limits measured against the snapshot

**No order was placed on 2026-11-10.** Evidence: `state/business-snapshot.json` carries `"date": "2026-11-10"` and `generatedAt` 1794259083756 (2026-11-10 04:18 WIB); `risk.tradesToday` is `0`; the newest order in `orders` is `ord_mw5whdjb015`, `createdAt` 1794025534151 (2026-11-07 11:25 WIB / 04:25 UTC), three days before the snapshot date. `promotions` is an empty array, so no strategy changed status in this cycle either.

The desk's decisions for the cycle, all recorded as `skipped`:

| Strategy | Symbol | Action | Reason |
|---|---|---|---|
| XLE-trend-fast10-slow20 | XLE | skipped | below the notional floor |
| XOM-trend-fast10-slow30 | XOM | skipped | already at target |
| GLD-momentum-lookback30-threshold0 | GLD | skipped | already at target |
| NVDA-mean_reversion-entry1-period20 | NVDA | skipped | already at target |
| XOM-trend-fast15-slow20 | XOM | skipped | already at target |
| XOM-trend-fast10-slow40 | XOM | skipped | already at target |
| JPM-mean_reversion-entry1-period30 | JPM | skipped | below the notional floor |
| IWM-mean_reversion-entry1-5-period10 | IWM | skipped | below the notional floor |

Five skips are "already at target"; three are "below the notional floor". The two strategies still in `research` (`XLE-trend-fast10-slow30`, `JPM-mean_reversion-entry1-5-period10`) appear in no decision and in no order, which is consistent with only promoted strategies being traded.

### Hard limits measured

Limits as configured in `risk.limits`; measured values from `account`, `positions` and the `measured` block of each order's `riskApproval`.

| Limit | Configured ceiling | Measured value | Headroom |
|---|---|---|---|
| One instrument, % of NAV | 20% (`maxPositionPct` 0.2) | 15.33% now (NVDA 144,443.35 / 942,086.59); XOM 14.60%; GLD 15.25%. Highest recorded post-trade `postPositionPctOfNav` on any approval: 15.01% | 4.67 pts |
| Whole book, % of NAV | 100% (`maxGrossExposurePct` 1) | 45.18% now (`gross` 425,638.53 / NAV 942,086.59). Highest recorded post-trade `postGrossPctOfNav`: 74.96% (ord_mw4fm4yh011) | 25.04 pts |
| Leverage | 2× (`maxLeverage` 2) | 0.452× now (`account.leverage`). Highest recorded post-trade `postLeverage`: 0.750× | 1.25× |
| Drawdown | 25% (`maxDrawdownPct` 0.25) | 5.79% (`account.drawdownPct` 0.057913407360254555) | 19.21 pts |
| Daily loss | 5% (`maxDailyLossPct` 0.05) | Worst recorded `dailyChangePct` on any approval: −4.85% (ord_mw4fm4yh011, 1793936736665). Account-level daily change for 2026-11-10 is **absent** from the snapshot | 0.15 pts at the recorded worst |
| Open positions | 6 (`maxOpenPositions` 6) | 3 now (`account.openPositions` 3: XOM long, NVDA long, GLD short). Highest recorded `postOpenPositions`: 5 (ord_mw4fm4yh011) | 3 positions |
| Trades per day | 20 (`maxDailyTrades` 20) | 0 today (`risk.tradesToday` 0). Highest recorded `tradesToday` on any approval: 3 (ord_mvy7m2pa007) | 20 trades |
| One order, % of NAV | 20% (`maxOrderNotionalPct` 0.2) | Highest recorded `orderPctOfNav`: 15.01% (ord_mvy7m2pa007). On the four approvals where `orderPctOfNav` is absent, the ratio computed from the recorded notional and NAV peaks at 15.82% (ord_mw2yqwkb005: 151,693.69 / 959,119.94) | 4.18 pts |
| Minimum notional | IDR 5,000 (`minNotionalIdr` 5000) | Smallest executed order IDR 5,383.52 (ord_mw1i3kdg001) | 383.52 IDR |

No limit is looser than configured, and none is exceeded by any recorded figure. The tightest measurement on the book is the daily-loss rule: the worst recorded daily change of −4.85% sat 0.15 percentage points inside a 5% ceiling, so the day-to-day loss rule is the constraint with least room, not the position, gross, leverage or drawdown rules.

## 2. Orders refused

**None.** Every one of the 14 entries in `orders` has `status: "filled"`, and each has a matching fill in `fills` (14 orders, 14 fills, one-to-one on order id, symbol, side, units and price). The snapshot contains no order in a rejected, refused or cancelled state, and no record of a refusal reason anywhere in the file.

Each `riskApproval` object carries `checkedAt`, `warnings` and `measured`. `warnings` is an empty array on all 14 approvals. The snapshot carries **no `violations` field and no explicit verdict field** on any approval — a refusal is inferable from a non-empty violation list, and that list is absent here because no approval recorded one. The verdict for all 14 orders is therefore "approved with no warnings", which is what the recorded order state supports.

## 3. Orders that opened risk without a promoted strategy behind them

**None. Verified against the `strategies` block: zero.** Every order's `reason` names a strategy id, and every one of those ids carries `status: "promoted"` in the snapshot:

| Strategy behind the orders | Orders | Status | Promoted at / by |
|---|---|---|---|
| IWM-mean_reversion-entry1-5-period10 | 2 (ord_mw4fm4yh011, ord_mw5whdjb015) | promoted | 1793936736543 / out-of-sample-validation |
| XLE-trend-fast10-slow20 | 3 (ord_mvy7m2kv001, ord_mw2yqwjq003, ord_mw5whdin013) | promoted | 1793847294308 / quality_assurance |
| NVDA-mean_reversion-entry1-period20 | 2 (ord_mvy7m2pa007, ord_mw4fm4wv009) | promoted | 1793560499530 / out-of-sample-validation |
| GLD-momentum-lookback30-threshold0 | 5 (ord_mvy7m2nz005, ord_mw0eheuq001, ord_mw0ehexn003, ord_mw2yqwkb005, ord_mw2yqwl6007) | promoted | 1793560499528 / out-of-sample-validation |
| XOM-trend-fast10-slow30 | 2 (ord_mvy7m2mj003, ord_mw1i3kdg001) | promoted | 1793936094454 / quality_assurance |
| XOM-trend-fast15-slow20 | 0 orders | promoted | 1793936094458 / quality_assurance |
| XOM-trend-fast10-slow40 | 0 orders | promoted | 1793936094456 / quality_assurance |

The two `research` strategies, `XLE-trend-fast10-slow30` and `JPM-mean_reversion-entry1-5-period10`, appear in no order, no fill and no decision. No order in the snapshot rests on an unpromoted, unvalidated or absent strategy.

One observation on ownership rather than compliance: three separate promoted strategies trade the same symbol XOM (`XOM-trend-fast10-slow30`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`) and all three are recorded in this cycle's decisions as "already at target", while `positions` holds a single XOM line of 14.60% of NAV. The snapshot records no per-strategy split of that one position, so which strategy owns the XOM risk is not determinable from the file.

## 4. Gaps found

**G1 — Five promoted strategies carry an out-of-sample Sharpe below the 0.5 promotion floor.** The floor is stated in the strategies' own `notes` fields ("out-of-sample sharpe 0.07 is below 0.5"; "OOS Sharpe 0.6079 on 19 trades sits just above the 0.5 floor"). Recorded OOS Sharpe against that floor:

| Strategy | Status | Recorded OOS Sharpe | Below 0.5? | Own note |
|---|---|---|---|---|
| XLE-trend-fast10-slow20 | promoted | −0.07525295255182703 | yes | "out-of-sample sharpe -0.08 is below 0.5" |
| XOM-trend-fast10-slow30 | promoted | −0.11279415657559308 | yes | "out-of-sample sharpe -0.11 is below 0.5" |
| XOM-trend-fast10-slow40 | promoted | 0.07017262484629723 | yes | "out-of-sample sharpe 0.07 is below 0.5; 23 trades is below 30" |
| GLD-momentum-lookback30-threshold0 | promoted | 0.30823974214274247 | yes | "cleared the compliance policy: paper_only, tradable_instrument, validated" |
| XOM-trend-fast15-slow20 | promoted | 0.45862569249389057 | yes | "out-of-sample sharpe 0.46 is below 0.5" |

Each of these five also carries `validation.result: "pass"`, and three of them have traded live against the book (XLE-trend-fast10-slow20, XOM-trend-fast10-slow30 and GLD-momentum; `XOM-trend-fast15-slow20` and `XOM-trend-fast10-slow40` have filled no orders). The promotion record and the office's own promotion floor disagree, and the disagreement was not enforced. `XOM-trend-fast10-slow40` additionally fails the 30-trade floor on its own note (23 trades) while holding `promoted` status.

**G2 — Validation notes contradict the metrics recorded beside them in the same snapshot.** This is a data-integrity failure in the promotion evidence, not a view difference:

- `XLE-trend-fast10-slow20` validation notes: "in-sample Sharpe 1.8142787127347912, out-of-sample Sharpe 2.2572577440528554, 61 in-sample trades and 14 out-of-sample trades". Its `metrics.outOfSample` records Sharpe −0.07525295255182703 on 15 trades, and `metrics.inSample` records Sharpe 1.9602099501689374 on 43 trades.
- `XOM-trend-fast15-slow20` validation notes: "OOS Sharpe 0.6079 on 19 trades sits just above the 0.5 floor". Its `metrics.outOfSample` records Sharpe 0.45862569249389057 on 21 trades.
- `XOM-trend-fast10-slow30` validation notes: "clears all five office criteria; 13 OOS trades". Its `metrics.outOfSample` records 11 OOS trades and Sharpe −0.11279415657559308.
- `XOM-trend-fast10-slow40` validation notes: "candidate passes all configured promotion criteria on measured metrics". Its `metrics.outOfSample` records Sharpe 0.07017262484629723 on 11 trades, with 23 total trades.

**G3 — Validation records are re-stamped at snapshot time instead of being recorded at promotion.** Five strategies show `validation.at` equal to the snapshot generation time (1794259083341, 1794259083346, 1794259083354, 1794259083359 — all within milliseconds of `generatedAt` 1794259083756), while their `promotedAt` values are days earlier (1793847294308 = 2026-11-05 for XLE-trend-fast10-slow20, 1793936094454–1793936094458 = 2026-11-06 for the XOM and JPM candidates). The promotion evidence for these strategies is therefore regenerated on every snapshot, and the notes in G2 cannot be assumed to describe the record that existed when the strategy was promoted. The four strategies validated by `out-of-sample-validation` (GLD-momentum, NVDA-mean_reversion, JPM-mean_reversion-entry1-period30, IWM-mean_reversion) carry `validation.at` equal to their `createdAt` and do not show this pattern.

**G4 — Inconsistent evidence path in one validation record.** `XLE-trend-fast10-slow20` cites `docs/business-reports/validation-2026-11-03.md` as a relative path; the equivalent records for `XOM-trend-fast10-slow30`, `XOM-trend-fast15-slow20` and `XOM-trend-fast10-slow40` cite absolute paths under `/home/stocks/virtual-office/docs/business-reports/`. One of the four cannot be resolved the same way as the others from any working directory other than the office root.

**G5 — Data-integrity quarantine: CL and GC remain untradable.** `state/business-market.json` (date 2026-11-10, generatedAt 1794259083726) marks CL `"tradable": false` with reasons "last bar 2026-11-03 is 7 days old" and "31.0% of expected sessions missing", and GC `"tradable": false` with the reason "no cached series" (0 bars). Neither symbol appears in `positions`, `orders`, `fills` or `strategies`, and the market file's own `gaps` array is empty, so no exposure and no order sits behind a quarantined instrument. This is a persistent condition carried over from the 2026-11-09 report, not a new event; the CL feed is stale by seven days and remains unrepaired. All instruments the desk trades — NVDA, JPM, XOM, IWM, XLE, GLD — are marked `tradable: true`.

**G6 — Two fields are absent from the risk-approval record, so two limits are unmeasured on part of the book.** `orderPctOfNav` is absent on four approvals (ord_mw5whdjb015, ord_mw5whdin013, ord_mw2yqwkb005, ord_mw0eheuq001 — all `reduceOnly: true`) and `dailyChangePct` is absent on the same four. `reduceOnly` is recorded as `null` on eight approvals rather than `false`, so it distinguishes "the engine determined this reduces an existing position" from "not computed", not "not reduce-only". The order-size limit was therefore not measured and recorded on four of fourteen approvals, and the daily-loss limit was not recorded on those four either.

**G7 — Fill currency label conflicts with the amounts.** Every fill carries `"currency": "USD"` while its `priceIdr`, `units` and the `notionalIdr` in the matching order are IDR-denominated, and the account's `capital.currency` is `IDR`. The risk engine measures every limit against the IDR notional, so the exposure arithmetic is consistent; the label on the fill is not.

## 5. Verdict

**Gaps found.** The desk's trading conduct on 2026-11-10 was within every hard limit and every order carried a promoted strategy, but the promotion control did not hold: five strategies recorded as promoted carry an out-of-sample Sharpe below the office's own 0.5 floor, three of them have traded the book, and the validation notes filed beside them contradict the metrics recorded in the same snapshot. CL and GC remain quarantined with no exposure behind them.

Next actions:

1. **Re-run the promotion check against the recorded metrics** for XLE-trend-fast10-slow20, XOM-trend-fast10-slow30, XOM-trend-fast10-slow40, GLD-momentum-lookback30-threshold0 and XOM-trend-fast15-slow20, and demote or re-validate each one whose recorded out-of-sample Sharpe is below 0.5.
2. **Reconcile the four contradicted validation notes** (G2) against the metrics blocks they were filed beside, and record which number is correct.
3. **Stop re-stamping `validation.at` at snapshot time** (G3); write the promotion evidence once, at promotion, and leave it immutable.
4. **Record `orderPctOfNav` and `dailyChangePct` on every approval**, including reduce-only orders, so both limits are measured on the whole book (G6).
5. **Repair or retire the CL feed** (G5) and re-check GC's cached series; both stay untradable until their data clears.
6. **Normalise the fill currency label** to the currency of the amounts it reports, or state the conversion explicitly (G7).
