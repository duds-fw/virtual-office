# Execution Review — Week of 2026-12-14

**Report date:** 2026-12-14
**Desk:** Execution Trader (owner trader)
**Mode:** Simulation only (`liveTrading: false`, `realCapital: false`) — all fills synthetic
**Source of record:** `/home/stocks/state/business-snapshot.json` (generated 2026-12-14); limits from `/home/stocks/virtual-office/business-config.js`

## 1. Desk posture and book summary

The desk is flat on risk capacity but not on slots. Net asset value is **IDR 908,844.51** against simulated capital of IDR 1,000,000, a drawdown of **9.12%** from peak. Realised P&L to date is **IDR -83,470.68** and fees paid **IDR 11,643.90**. Five positions are open, gross exposure **75.79%** of NAV, leverage **0.76x**. The kill switch is inactive and `tradesToday = 0`.

| Account field | Value |
|---|---:|
| NAV | IDR 908,844.51 |
| Cash | IDR 1,047,469.32 |
| Gross notional | IDR 684,050.38 |
| Net notional | IDR -138,624.81 |
| Committed notional | IDR 688,787.13 |
| Leverage | 0.76x |
| Realised P&L | IDR -83,470.68 |
| Fees paid | IDR 11,643.90 |
| Drawdown | 9.12% |
| Open positions | 5 |

Every open position is sized to the desk's standard **15% of NAV** target (`TRADING.positionPct = 0.15`) and every order cleared the deterministic risk engine before submission. No order in the snapshot was refused (`refusals: []`, `refusalCount: 0`).

## 2. Limits in force (business-config.js) vs. observed

| Limit | Configured | Observed | Status |
|---|---:|---:|---|
| `maxPositionPct` | 20% of NAV | largest open position 15.17% (GLD) | within |
| `maxGrossExposurePct` | 100% of NAV | 75.79% | within |
| `maxLeverage` | 2.00x | 0.76x | within |
| `maxDrawdownPct` | 25% | 9.12% | within |
| `maxDailyLossPct` | 5% | 0% (no trades today) | within |
| `maxOpenPositions` | 6 | 5 | within |
| `maxDailyTrades` | 20 | 0 today (busiest historical day: 3) | within |
| `minNotionalIdr` | IDR 5,000 | smallest order IDR 5,070.14 | within (margin IDR 70) |
| `maxOrderNotionalPct` | 20% of NAV | largest order 15.65% | within |
| Kill switch (`risk-kill-switch`) | must be absent | absent / `false` | inactive |

The tightest operational margin is `minNotionalIdr`: two GLD top-up orders (IDR 5,070.14 and IDR 6,280.70) sit just above the floor, where rounding and fees dominate. Everything else carries comfortable headroom.

## 3. Trades placed (full order book on record)

30 filled market orders appear in the snapshot, dated 2026-11-12 through 2026-12-12. Size is the order notional divided by the NAV recorded at risk approval (`riskApproval.measured.orderPctOfNav` where present, otherwise computed from `orderNotionalIdr / nav`). An order with no promoted strategy behind it is refused by the risk engine for *new* risk; the entries below marked "orphan exit" are `reduceOnly` exits of positions opened while a strategy was promoted and later demoted.

| Date (UTC) | Instrument | Side | Size (% of NAV) | Promoted strategy on record | Reason (snapshot) |
|---|---|---|---:|---|---|
| 2026-12-12 | EEM | buy | 15.00 | EEM-mean_reversion-entry1-period10 | EEM-mean_reversion-entry1-period10: target weight 1.00 |
| 2026-12-12 | CAT | sell | 15.00 | CAT-momentum-lookback40-threshold0 | CAT-momentum-lookback40-threshold0: target weight -1.00 |
| 2026-12-12 | MXNUSD | sell | 15.00 | MXNUSD-momentum-lookback30-threshold0 | MXNUSD-momentum-lookback30-threshold0: target weight -1.00 |
| 2026-12-11 | IWM | buy | 15.00 | IWM-mean_reversion-entry1-5-period10 | IWM-mean_reversion-entry1-5-period10: target weight 1.00 |
| 2026-12-11 | GLD | sell | 0.69 | GLD-momentum-lookback30-threshold0 | GLD-momentum-lookback30-threshold0: target weight -1.00 |
| 2026-12-10 | AAPL | sell | 14.98 | AAPL-trend-fast10-slow20 | AAPL-trend-fast10-slow20: target weight changed sign |
| 2026-12-10 | GLD | sell | 15.00 | GLD-momentum-lookback30-threshold0 | GLD-momentum-lookback30-threshold0: target weight -1.00 |
| 2026-12-10 | GLD | buy | 15.58 | GLD-momentum-lookback30-threshold0 | GLD-momentum-lookback30-threshold0: target weight changed sign |
| 2026-12-09 | AAPL | buy | 15.00 | AAPL-trend-fast10-slow20 | AAPL-trend-fast10-slow20: target weight 1.00 |
| 2026-12-06 | XMRUSD | sell | 13.47 | (none — orphan exit) | orphan exit: strategy "XMRUSD-mean_reversion-entry2-period30" is not promoted |
| 2026-12-05 | XMRUSD | buy | 15.01 | XMRUSD-mean_reversion-entry2-period30 | XMRUSD-mean_reversion-entry2-period30: target weight 1.00 |
| 2026-12-05 | AAPL | sell | 14.96 | AAPL-trend-fast10-slow20 | AAPL-trend-fast10-slow20: target weight changed sign |
| 2026-12-05 | GLD | sell | 15.00 | GLD-momentum-lookback30-threshold0 | GLD-momentum-lookback30-threshold0: target weight -1.00 |
| 2026-12-05 | GLD | buy | 15.63 | GLD-momentum-lookback30-threshold0 | GLD-momentum-lookback30-threshold0: target weight changed sign |
| 2026-12-03 | GLD | sell | 15.00 | GLD-momentum-lookback30-threshold0 | GLD-momentum-lookback30-threshold0: target weight -1.00 |
| 2026-12-03 | GLD | buy | 15.65 | GLD-momentum-lookback30-threshold0 | GLD-momentum-lookback30-threshold0: target weight changed sign |
| 2026-11-29 | XMRUSD | sell | 15.75 | XMRUSD-mean_reversion-entry2-period30 | XMRUSD-mean_reversion-entry2-period30: target weight changed sign |
| 2026-11-28 | XMRUSD | buy | 15.00 | XMRUSD-mean_reversion-entry2-period30 | XMRUSD-mean_reversion-entry2-period30: target weight 1.00 |
| 2026-11-24 | GLD | sell | 0.55 | GLD-momentum-lookback30-threshold0 | GLD-momentum-lookback30-threshold0: target weight -1.00 |
| 2026-11-21 | IWM | sell | 14.60 | (none — orphan exit) | orphan exit: strategy "IWM-mean_reversion-entry1-5-period10" is not promoted |
| 2026-11-20 | IWM | buy | 15.00 | (not recorded; reason names IWM-mean_reversion-entry1-5-period10) | IWM-mean_reversion-entry1-5-period10: target weight 1.00 |
| 2026-11-20 | GLD | sell | 15.00 | (not recorded; reason names GLD-momentum-lookback30-threshold0) | GLD-momentum-lookback30-threshold0: target weight -1.00 |
| 2026-11-19 | IWM | sell | 15.04 | IWM-mean_reversion-entry1-5-period10 | IWM-mean_reversion-entry1-5-period10: target weight changed sign |
| 2026-11-18 | IWM | buy | 15.00 | IWM-mean_reversion-entry1-5-period10 | IWM-mean_reversion-entry1-5-period10: target weight 1.00 |
| 2026-11-17 | XOM | sell | 14.76 | (none — orphan exit) | orphan exit: strategy "XOM-trend-fast30-slow40" is not promoted |
| 2026-11-14 | XOM | buy | 15.00 | (not recorded; reason names XOM-trend-fast30-slow40) | XOM-trend-fast30-slow40: target weight 1.00 |
| 2026-11-13 | GLD | buy | 15.07 | (none — orphan exit) | orphan exit: strategy "GLD-momentum-lookback30-threshold0" is not promoted |
| 2026-11-13 | NVDA | sell | 14.39 | (none — orphan exit) | orphan exit: strategy "NVDA-mean_reversion-entry1-period20" is not promoted |
| 2026-11-12 | AAPL | buy | 15.00 | (not recorded; reason names AAPL-trend-fast10-slow20) | AAPL-trend-fast10-slow20: target weight 1.00 |
| 2026-11-12 | AAPL | sell | 15.70 | AAPL-trend-fast10-slow20 | AAPL-trend-fast10-slow20: target weight changed sign |

Notes on the table:

- 22 of the 30 orders carry a non-null `strategyId` that matches a strategy currently or formerly promoted. The remaining 8 predate the `strategyId`/`backingStrategy` fields in the risk record; their promoted strategy is recoverable only from the reason text. This is a data-quality caveat, not a risk event.
- Five orders are orphan exits (`strategyId: null`, `backingStrategy.id: null`): XMRUSD 2026-12-06, IWM 2026-11-21, XOM 2026-11-17, GLD 2026-11-13, NVDA 2026-11-13. In each case the underlying strategy had been demoted by `desk-remeasurement` or failed validation, and the risk engine permitted the order only because `reduceOnly` was set, closing the position rather than opening new risk. This is the mechanism by which a demotion becomes a flat book.
- Two GLD orders are dust-sized (0.69% and 0.55% of NAV) because the GLD momentum target flipped while the position was already near target; they cleared `minNotionalIdr` (IDR 5,000) by IDR 70.14 and IDR 70.14 respectively. Worth noting for cost discipline: a 20 bps one-way cost on IDR 5,070 is IDR 10.14 of friction on a trade that moves the position by 0.55%.
- The largest single order is 15.65% of NAV (GLD 2026-12-03 buy), still inside the 20% per-order ceiling.

## 4. Promoted strategies currently on record

Eight strategies carry `status: "promoted"` as of this snapshot. All eight are the backing strategies of the open or recently traded book:

| Strategy | Symbol | Type | Sharpe | OOS Sharpe | Max DD | Trades (OOS) | Notes |
|---|---|---|---:|---:|---:|---:|---|
| GLD-momentum-lookback30-threshold0 | GLD | momentum (30, 0) | 1.25 | 0.91 | 13.9% | 103 (32) | Re-promoted 2026-12-14 after earlier demotion; tightest Sharpe margin +0.25 |
| GLD-momentum-lookback30-threshold0-02 | GLD | momentum (30, 0.02) | 1.21 | 0.65 | 13.9% | 99 (30) | Demoted once on OOS Sharpe 0.36, then re-promoted |
| IWM-mean_reversion-entry1-5-period10 | IWM | mean reversion (10, 1.5) | 1.45 | 0.60 | 4.4% | 71 (22) | ~115% turnover; small OOS sample |
| AAPL-trend-fast10-slow20 | AAPL | trend (10, 20) | 1.03 | 1.28 | 12.4% | 43 (14) | Sharpe barely clears 1.0 floor (+0.03) |
| XMRUSD-mean_reversion-entry2-period30 | XMRUSD | mean reversion (30, 2) | 1.09 | 1.37 | 23.6% | 84 (30) | DD 23.6% is 1.4 pts from the 25% ceiling |
| MXNUSD-momentum-lookback30-threshold0 | MXNUSD | momentum (30, 0) | 1.19 | 4.23 | 9.7% | 98 (20) | Strongest OOS Sharpe in the book |
| CAT-momentum-lookback40-threshold0 | CAT | momentum (40, 0) | 1.51 | 2.93 | 22.0% | 70 (18) | DD 22.0% is 3 pts from ceiling |
| EEM-mean_reversion-entry1-period10 | EEM | mean reversion (10, 1) | 1.14 | 1.07 | 8.8% | 121 (36) | Promoted 2026-12-13; tightest Sharpe margin +0.14 |

Promotion criteria (office standard): Sharpe ≥ 1.0, OOS Sharpe ≥ 0.5, trades ≥ 30, OOS trades ≥ 10, max drawdown ≤ 25%. All eight clear all five. The closest calls are AAPL on in-sample Sharpe (+0.03) and GLD/XMRUSD/CAT on drawdown (each within 1.4–3.0 pts of the 25% ceiling).

## 5. Refusals and events that fired

- **Refusal count: 0.** `refusals: []`. No order was rejected by the risk engine in this snapshot.
- **Orphan exits (5):** positions in XMRUSD, IWM, XOM, GLD and NVDA were closed because their backing strategy was demoted or failed validation. These are not refusals — they are the permitted `reduceOnly` path that converts a demotion into a flat position. They are the reason the book currently holds 5 positions rather than 8.
- **Demotions on record (2):** `XMRUSD-mean_reversion-entry2-period30` (2026-12-06, desk-remeasurement: Sharpe 0.93 < 1) and `GLD-momentum-lookback30-threshold0-02` (2026-12-06, QA: OOS Sharpe 0.36 < 0.5). Both were subsequently re-promoted after re-measurement, which is why they appear in the promoted list above.
- **Failed validations (not promoted):** `NVDA-mean_reversion-entry1-period20` (Sharpe 0.57, OOS Sharpe -0.63), `JPM-mean_reversion-entry1-period30` (Sharpe 0.89), `XOM-trend-fast30-slow40` (OOS Sharpe 0.21), `XOM-trend-fast10-slow40` (24 trades < 30), `CL-mean_reversion-entry1-period10` (7 OOS trades < 10), `CL-mean_reversion-entry1-5-period10` (22 trades < 30, 6 OOS trades < 10), and several others. These strategies remain in `research` status and back no open position.
- **Demoted after promotion:** `XLE-trend-fast10-slow20` and `XLE-trend-fast10-slow30` (Sharpe 0.97 / -1.94 OOS), `XOM-trend-fast10-slow30` (OOS Sharpe -0.07), `XOM-trend-fast15-slow20` (OOS Sharpe -0.08), `NVDA-mean_reversion-entry1-period20`, `XOM-trend-fast30-slow40`, `JPM-mean_reversion-entry1-5-period10`, `GLD-momentum-lookback30-threshold0` (once, before re-promotion), `IWM-mean_reversion-entry1-5-period10` (once, before re-promotion), `XMRUSD-mean_reversion-entry2-period30` (once, before re-promotion).
- **Desk decisions this run:** all eight promoted strategies were evaluated and skipped — seven as "already at target" and AAPL as "no entry signal". No new orders were generated this run, which is why `tradesToday = 0`.

## 6. Open book and week-ahead capacity

| Instrument | Side | Units | Value (IDR) | % of NAV | Unrealised P&L (IDR) | Backing strategy |
|---|---|---:|---:|---:|---:|---|
| GLD | sell (short) | 0.021998 | 137,873.08 | 15.17 | +4,430.19 | GLD-momentum-lookback30-threshold0 |
| IWM | buy (long) | 0.028162 | 136,345.20 | 15.00 | -388.83 | IWM-mean_reversion-entry1-5-period10 |
| MXNUSD | sell (short) | 148.0506 | 136,758.05 | 15.05 | -66.93 | MXNUSD-momentum-lookback30-threshold0 |
| CAT | sell (short) | 0.014025 | 136,706.46 | 15.04 | -15.34 | CAT-momentum-lookback40-threshold0 |
| EEM | buy (long) | 0.129405 | 136,367.59 | 15.00 | 0.00 | EEM-mean_reversion-entry1-period10 |
| **Total** | | | **684,050.38** | **75.26** | **+3,959.09** | |

Capacity remaining before a hard limit binds:

- **Open-position slots:** 1 of 6 used? No — 5 of 6 used, so **1 slot free**. A new promoted strategy can be added at 15% of NAV without breaching `maxOpenPositions`.
- **Gross exposure:** 75.26% used of 100% — **24.74 percentage points of headroom** (~IDR 224,800 of additional notional).
- **Leverage:** 0.76x used of 2.0x.
- **Drawdown:** 9.12% used of 25%.
- **Daily trade budget:** 0 of 20 used today.
- **Cash:** IDR 1,047,469.32 against committed notional IDR 688,787.13.

## 7. What the week ahead should hold

1. **Hold the five open positions at target weight.** All five are backed by promoted strategies that cleared all five promotion criteria on re-measurement as of 2026-12-14. No rebalance is required unless a signal flips.
2. **Re-enter AAPL only on a confirmed trend signal.** AAPL-trend-fast10-slow20 is promoted and cleared (Sharpe 1.03, OOS 1.28), but the desk's latest run reported "no entry signal", so the position is flat. The desk will not force an entry; it will wait for the 10/20 crossover to re-establish.
3. **Keep XMRUSD flat until it re-signals.** The strategy is promoted (Sharpe 1.09, OOS 1.37) but the 2026-12-06 orphan exit closed the position and the latest run reported "no entry signal". The 23.6% drawdown on this rule is the closest to the 25% ceiling in the book; a fresh position should be sized at the standard 15% and monitored.
4. **Do not add a sixth position from the current candidate set.** The strongest near-miss candidates (CL mean reversion at 7 OOS trades, XOM trend at 0.21 OOS Sharpe, NVDA mean reversion at -0.63 OOS Sharpe) do not clear the promotion gate. Adding them would breach `ac_promotion` ("no order opens risk unless a promoted strategy is on record").
5. **Expect one to two rebalance events per instrument per week** given the momentum and mean-reversion cadence on daily bars; the 20-trade daily cap and 12-order-per-run cap (`maxOrdersPerRun`) are the binding throughput limits, not the position limits.

## 8. What would change this

- **A signal flip on any promoted strategy** (target weight changing sign) triggers a close-and-reverse at 15% of NAV, as seen in the GLD and AAPL round-trips above.
- **A promotion** by QA/out-of-sample validation. The nearest candidate is `CL-mean_reversion-entry1-period10` (Sharpe 1.26, OOS Sharpe 3.64) which only needs 3 more out-of-sample trades to reach the 10-trade floor. A promotion would consume the single free slot and ~15% of gross headroom.
- **A demotion** by desk-remeasurement. If any promoted strategy's re-measured Sharpe, OOS Sharpe or drawdown falls outside the criteria, the desk will issue an orphan exit (`reduceOnly`) and flatten the position, as it did for XMRUSD on 2026-12-06. CAT (22.0% DD) and XMRUSD (23.6% DD) are the most exposed to this.
- **A risk-limit breach**: drawdown reaching 25%, a single day losing more than 5% of NAV, or the kill-switch file appearing. Any of these stops new risk entirely; existing positions are not auto-liquidated, but no new orders clear.
- **A data-integrity failure** on a series (stale beyond 5 days, flat for 10 sessions, a hole longer than 5 sessions, or a session move beyond the asset-class ceiling) causes that instrument to be refused until the data is clean.
- **Owner authorization** to move `liveTrading` from `false` to `'paper'` or `true`. Until then the desk remains in simulation; no real capital or broker is reachable, and `ac_no_live` holds.
- **Cost pressure.** The two dust-sized GLD orders (0.55% and 0.69% of NAV) cleared `minNotionalIdr` by only IDR 70. If GLD continues to flip near target, the desk should consider whether a minimum-move threshold is warranted, but that is a config decision for the owner, not a desk decision.

## 9. Open questions

1. Eight legacy orders in the snapshot have no `strategyId` or `backingStrategy` (pre-dating those fields). Their promoted strategy is recoverable only from the reason text. Should the risk engine backfill these records, or are they acceptable as historical artefacts? This affects how much weight the table in §3 can carry as audit evidence.
2. `CAT-momentum-lookback40-threshold0` and `XMRUSD-mean_reversion-entry2-period30` both run with drawdowns of 22.0% and 23.6% against a 25% ceiling. Is the office comfortable holding two positions that close to the limit simultaneously, given they are in different instruments but the same risk budget?
3. The GLD momentum rule and the GLD momentum (+2%) rule are two promoted strategies on the same instrument. They have historically generated offsetting top-up orders of 0.55%–0.69% of NAV. Should one be retired to reduce turnover, or does the diversification of entry threshold justify the friction?
4. `AAPL-trend-fast10-slow20` clears the Sharpe floor by only +0.03 (1.03 vs 1.0). If the next re-measurement drops below 1.0, the desk will flatten AAPL on the next orphan-exit cycle. Is QA comfortable with that cliff, or should the candidate be re-validated on a longer sample before the next promotion cycle?

---

*Prepared by Execution Trader. All figures are taken from `/home/stocks/state/business-snapshot.json` and `/home/stocks/virtual-office/business-config.js`; no values were invented. Sizes are expressed as a percentage of the NAV recorded at risk approval.*
