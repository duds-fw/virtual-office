# Compliance and Policy Check — 2026-12-01

**Sources:** `state/business-snapshot.json` (generatedAt 1796083330535, date 2026-12-01), `state/strategies.json`, `virtual-office/docs/agency-decisions.md` (D12–D14), `virtual-office/business-config.js` (RISK limits).

**Status statement.** This office is not a licensed broker, dealer, investment adviser or fund manager. It runs a simulated book on the owner's own capital, holds no client money, takes no custody, and routes no order to a venue on behalf of a third party. Nothing in this report should be read as a regulated activity, a client-facing trade confirmation, or a solicitation. Any sentence below that would otherwise read as regulated activity is qualified by that fact.

## 1. Orders placed today

**None.** `risk.tradesToday = 0` of the configured 20, and `refusals` is empty with `refusalCount = 0`. The newest order in the ledger is `ord_mx1fabgw005` (XMRUSD sell, 148,174.86 IDR notional), created 1795931569040 — about 42 hours before this snapshot. The desk's intake for the day produced five decisions (four `refused` on data integrity, one `skipped` for no entry signal) and placed no order. The two open positions (AAPL long, GLD short) are unchanged from the prior tick.

The ledger holds **30 orders and 30 fills** in total. Every one of the 30 carries a `riskApproval` object with `warnings: []`. The measured post-trade values across the ledger stay inside every configured limit: largest order 15.01% of NAV against a 20% cap, largest position 15.26% against 20%, gross exposure 30.3% against 100%, leverage 0.30x against 2.0x, 2 of 6 open positions, drawdown 5.92% against 25%, smallest order 5,070.14 IDR against the 5,000 IDR floor.

## 2. Orders refused, and the rule that refused them

**No order was refused by the risk engine.** `refusals: []` and `refusalCount: 0`. The refusal path in `risk-engine.js` (`checkOrder`) has never fired against live traffic; its coverage today comes from `tools/business_test.js` (203 passed at the last run), not from production.

What *was* refused this cycle is strategy-level, not order-level. The desk's decisions for the day:

| Strategy | Symbol | Action | Rule applied |
|---|---|---|---|
| `GLD-momentum-lookback30-threshold0` | GLD | refused | data integrity: last bar 2026-11-25 is 6 days old |
| `IWM-mean_reversion-entry1-5-period10` | IWM | refused | data integrity: last bar 2026-11-25 is 6 days old |
| `AAPL-trend-fast10-slow20` | AAPL | refused | data integrity: last bar 2026-11-25 is 6 days old |
| `GLD-momentum-lookback30-threshold0-02` | GLD | refused | data integrity: last bar 2026-11-25 is 6 days old |
| `XMRUSD-mean_reversion-entry2-period30` | XMRUSD | skipped | no entry signal |

These are refusals to open or increase risk under a promoted rule whose input series failed the freshness gate. They produced no order, so no position was opened. `XMRUSD-mean_reversion-entry2-period30` is the only promoted strategy that generated a signal evaluation this cycle and it returned "no entry signal", which is why the Monero position is flat and XMR exposure is zero. The kill switch is off (`risk.killSwitch = false`, no `risk-kill-switch` file) and no order was blocked by it.

## 3. Orders that opened risk without a promoted strategy

**None.** The engine rule (`risk-engine.js`, `approved_strategy` running on the exposure test, i.e. any order that increases notional rather than reducing it) requires a promoted strategy behind every risk-increasing order, and the four reduce-only exits in the ledger (`ord_mwq1q9c9009`, `ord_mwk6t684001`, `ord_mwe95qfj003`, `ord_mwe95qen001`) are verified closes with `postPositionPctOfNav = 0`. The remaining risk-increasing orders in the book either carry a typed `backingStrategy` (four of them, listed below) or pre-date the typed field introduced on 2026-11-19 and cannot be re-verified from the snapshot alone — that is an auditability gap, not evidence of an unbacked opening, and is reported in §4 rather than as a violation.

The four orders that do carry typed promotion evidence:

| Order | Symbol / side | Notional (IDR) | Reduce-only | Backing strategy | Promoted |
|---|---|---|---|---|---|
| `ord_mx1fabgw005` | XMRUSD sell | 148,174.86 | yes (close) | `XMRUSD-mean_reversion-entry2-period30` | 2026-11-22, out-of-sample-validation |
| `ord_mwzyf3aa003` | XMRUSD buy | 139,969.40 | no (opens) | `XMRUSD-mean_reversion-entry2-period30` | 2026-11-22, out-of-sample-validation |
| `ord_mwu2xtwj001` | GLD sell | 5,070.14 | no (adds to short) | `GLD-momentum-lookback30-threshold0` | 2026-11-17, out-of-sample-validation |
| `ord_mwn41qbt001` | IWM sell | 140,465.24 | yes (close) | `IWM-mean_reversion-entry1-5-period10` | 2026-11-19, quality_assurance |

The two positions still open (AAPL long 142,400.51 IDR, 15.1% of NAV; GLD short 142,682.49 IDR, 15.2% of NAV) are backed by `AAPL-trend-fast10-slow20` and `GLD-momentum-lookback30-threshold0`, both of which are in `status: promoted` in `state/strategies.json` and cleared all five office criteria on the 2026-11-25 re-measurement. The XMR round-trip (buy then sell) closed the position; no XMR exposure remains.

## 4. Gaps found

1. **Typed promotion evidence missing from 26 of 30 orders.** Only four orders carry `riskApproval.backingStrategy`. The field was introduced on 2026-11-19, so the earlier 26 records name their rule in free text only. This is an auditability gap, not a proven breach, but it means the historical ledger cannot be re-verified against the registry from the snapshot alone. Previous compliance reports flagged the same gap; it is unchanged.

2. **`promotedAt` is overwritten on re-promotion.** The promotion ledger is a rolling 50-event window and `strategies[].promotedAt` is restamped on every re-promotion, so the original promotion timestamp is lost. `XMRUSD-mean_reversion-entry2-period30` shows `promotedAt` 1796083330394 (2026-12-01 re-signing) while its validation was re-run at 1796083330426 and still passed; the earlier promotion at 1795376571514 is not recoverable from the record.

3. **`demotions: []` contradicts 11 non-null `demotedAt` records.** XLE-trend-fast10-slow20, XOM-trend-fast10-slow30, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, XOM-trend-fast30-slow40, JPM-mean_reversion-entry1-period30, JPM-mean_reversion-entry1-5-period10, NVDA-mean_reversion-entry1-period20, CL-mean_reversion-entry1-period10, IWM-mean_reversion-entry1-5-period10 and GLD-momentum-lookback30-threshold0 all carry non-null `demotedAt` and demotion notes, yet the top-level demotion ledger is empty. The two ledgers do not reconcile.

4. **Six records carry both `validation.result: "pass"` and a nested `validation.refused`.** XLE-trend-fast10-slow20 (-1.14 OOS Sharpe), XOM-trend-fast10-slow30 (0.31), XOM-trend-fast15-slow20 (-0.36), XOM-trend-fast10-slow40 (0.02 Sharpe and 24 trades), JPM-mean_reversion-entry1-5-period10 (0.55 Sharpe) and CL-mean_reversion-entry1-period10 (9 OOS trades) each show a passing independent validation alongside a promotion refusal that names the failing measure. The two fields answer different questions, but the naming reads as a contradiction and has already misled one concurrent reviewer.

5. **`maxLeverage: 2.0` is dead configuration.** `risk-engine.js` measures leverage and gross exposure from the same number (`postGross / NAV`) and checks the 1.0 gross cap first, so `postLeverage == postGrossPctOfNav` on all 30 approvals and the 2.0x ceiling can never fire. Either the gross cap rises to 200% or the leverage ceiling drops to 1.0x; neither was changed. This is an owner decision (`dec_s4umv`), not a compliance finding, but it should be recorded until resolved.

6. **The 5% daily-loss limit is unmeasurable today.** No session-open NAV is recorded in the snapshot, so the day's loss cannot be computed. The worst recorded day remains -4.8514% on 2026-11-06 (97% of the limit), which passed with no warning because the near-limit warning landed on 2026-11-26, the day after.

7. **Market data is stale.** All series carry their last bar at 2026-11-25, six days old. The desk refused four promoted strategies on that basis and opened no risk. The bars are still inside `maxAgeDays: 5` by one day on the Nasdaq/Frankfurter series; they turn non-tradable on 2026-12-02 unless refreshed.

8. **Fills carry `currency: "USD"` on an all-IDR book.** Every amount field is `*Idr` and `capital.currency` is `"IDR"`. Treated as simulated IDR throughout; this is a bookkeeping defect, not money at risk, but it should be corrected so a future reader does not misread the ledger.

9. **The risk-engine refusal path is untested in production.** `refusals: []` and `refusalCount: 0` for the entire life of the office. The logic is covered by `tools/business_test.js` (203 passed), but no live order has ever exercised it.

10. **XMRUSD is left out of the registry re-signing loop.** Four of the five promoted rules are re-signed each cycle (AAPL, GLD-momentum, GLD-momentum-02, IWM); `XMRUSD-mean_reversion-entry2-period30` is not, and its `promotedAt` still reads 1795376571514 while its validation was re-run at 00:02:10.426Z on 2026-12-01 and still passed. The discrepancy is cosmetic but persistent.

## 5. Boundary statement

`boundaries.liveTrading`, `boundaries.realCapital` and `externalPublishing` are all off. The office trades simulated capital only, on the owner's own account, under the risk limits in `business-config.js` and the promotion gate in `strategy.js`. No broker credential is in use, no order is routed to a venue, and no client money is held or moved. The office is not a licensed broker and does not present itself as one; the D14 authorisation to trade real capital through a broker has not been exercised.

**Verdict:** no order placed today, no order refused by the risk engine, no order that opened risk without a promoted strategy, no limit breached. Ten gaps reported, none of which is a proven breach; the material ones (typed evidence, demotion ledger, stale data, dead leverage cap) are auditability and configuration items rather than safety failures.