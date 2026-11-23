# Standing compliance patrol — 2026-11-25 14:30

**Verdict: COMPLIANT** — all eight hard-limit fields UNCHANGED and within bound.

Source (sole authority): `state/business-snapshot.json`; `date` 2026-11-24, `generatedAt` 1795456929550 (13:07:10 UTC / 21:07:10 UTC+8). NAV 929,954.26 IDR. Promotion evidence cross-checked against strategy records in the same snapshot.

## Eight hard limits — bound / measured / result

| # | Limit | Bound | Measured (source) | Result |
|---|---|---|---|---|
|1|One instrument|20% NAV|14.66% (AAPL long, 136,327.89/NAV)|UNCHANGED|
|2|Whole book|100% NAV|29.15% (gross 271,052.81/NAV)|UNCHANGED|
|3|Leverage|2x|0.2915x (`account.leverage`)|UNCHANGED|
|4|Drawdown|25%|7.00% (`account.drawdownPct` 0.07005)|UNCHANGED|
|5|Daily loss|5%|−4.85% worst per-order (ord_mw4fm4yh011)|UNCHANGED|
|6|Open positions|6|2 (`account.openPositions`)|UNCHANGED|
|7|Trades/day|20|0 (`risk.tradesToday`)|UNCHANGED|
|8|One order|20% NAV|15.84% (ord_mw2yqwkb005, 151,693.69/NAV)|UNCHANGED|

No limit is looser than stated.

## Measured detail

- **One order:** max `order.notionalIdr` 151,693.69 (ord_mw2yqwkb005, a `reduceOnly`-classified buy) ÷ NAV 929,954.26 = **15.8364%** (bound 20%). Min notional 5,383.52 (ord_mw1i3kdg001) vs the 5,000 floor. No top-level `orderPctOfNav` on any order — size derived from notional ÷ NAV.
- **Max position:** AAPL **14.66%** (long, 136,327.89) and GLD **14.49%** (short, 134,724.92) tied; both under the 20% cap.
- **Gross** 29.15% (271,052.81/NAV) of 100%. **Net** 1,602.98. **Cash** 888,889.74. **Leverage** 0.2915x of 2x. **Drawdown** 7.00% of 25%.
- **Open positions** 2/6. **tradesToday** 0/20. Kill switch off (`risk.killSwitch: false`).
- **Worst per-order daily change** −4.85% (ord_mw4fm4yh011, `riskApproval.measured.dailyChangePct` −0.0485137). This is a per-order field, NOT an account-level daily loss. No account-level `dailyChangePct` — present only under `order.riskApproval.measured`.

## Boundary flags — compliance policy `paper_only`

Live trading **OFF**; real capital **OFF**; external publishing **OFF**. Simulated/paper trading only. The company is not a licensed broker, investment adviser or fund manager. Source basis: GLD strategy note "cleared the compliance policy: paper_only, tradable_instrument, validated". The boundary rests on this compliance policy, not on any numeric field — do not infer a looser regime from the measured figures.

## Strategy promotion status

- **4 strategies promoted** with independent validation evidence. Current `promotedAt` timestamps: AAPL-trend-fast10-slow20 1795456929321; GLD-momentum-lookback30-threshold0 1795154863611; XOM-trend-fast10-slow30 1795456929354; XLE-trend-fast10-slow20 1793847294308 (validation notes: OOS sharpe -0.75 below 0.5 floor, refused on 2026-11-23).
- **NVDA-mean_reversion-entry1-period20**: demoted (`validation.result: "fail"`); measured: sharpe 0.57 below minimum 1, held-out sharpe -0.63 below 0.5 floor.
- **XOM-trend-fast15-slow20**: promoted but OOS sharpe -0.10 below 0.5 floor (refused on 2026-11-23).
- **Strategies in research (not promoted):** IWM-mean_reversion-entry1-5-period10, XOM-trend-fast30-slow40 (not in strategies list).
- **Current open positions** (AAPL, GLD) both map to promoted strategies.

## Confirmations

- 0 riskApproval warnings — all 26 orders' `warnings` = [].
- All 26 orders `filled`, each with a matching fill (26 fills).
- All 10 `risk.limits` fields UNCHANGED: maxPositionPct 0.2, maxGrossExposurePct 1, maxLeverage 2, maxDrawdownPct 0.25, maxDailyLossPct 0.05, maxOpenPositions 6, maxDailyTrades 20, maxOrderNotionalPct 0.2, minNotionalIdr 5000, killSwitchFile `risk-kill-switch`.
- NO account-level `dailyChangePct`; NO top-level `orderPctOfNav` (both exist only under `order.riskApproval.measured`) — neither fabricated.
- No order placed this patrol: the order set is the same 26 orders / 26 fills as prior intake; no new order id appeared. `promotions` [].
- Risk-reducing orders never blocked: the historical `reduceOnly` exits in the snapshot are all `filled` with 0 warnings; no risk-reducing order was submitted during this patrol.

## Orphan exit orders — strategies not promoted at time of order placement

Four orders carry the `orphan exit` tag, indicating the referenced strategy was not promoted when the order was generated:

1. **ord_mwq1q9c9009** (IWM sell): reason "orphan exit: strategy IWM-mean_reversion-entry1-5-period10 is not promoted" — strategy status: research.
2. **ord_mwk6t684001** (XOM sell): reason "orphan exit: strategy XOM-trend-fast30-slow40 is not promoted" — strategy not present in the strategies registry.
3. **ord_mwe95qfj003** (GLD buy): reason "orphan exit: strategy GLD-momentum-lookback30-threshold0 is not promoted" — order created before strategy promotion at 1795154863611; strategy now promoted.
4. **ord_mwe95qen001** (NVDA sell): reason "orphan exit: strategy NVDA-mean_reversion-entry1-period20 is not promoted" — strategy demoted (`validation.result: "fail"`).

These are noted as observations; no numeric limits were breached as a result.

**Compliance: CLEAR** — all eight hard-limit fields are within bound. No violations of position caps, gross exposure, leverage, drawdown, daily loss, open positions, trades/day, or order-notional limits. The orphan exit orders and strategy promotion status changes are noted for awareness but do not constitute hard-limit violations.

---
*Standing compliance patrol — automated between scheduled intakes. Covers hard limits, strategy promotion gate, and risk policy boundaries.*