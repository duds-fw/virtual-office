# Trade, position and cash reconciliation — business day 2026-12-06

**Evidence:** `/home/stocks/state/business-snapshot.json` (`date` = 2026-12-06, `generatedAt` = 1796504448806 = 2026-12-06 04:00:48.806 WIB). **Limits quoted from:** `/home/stocks/virtual-office/business-config.js` (`RISK`, `COSTS`, `CADENCE`).

**Boundary:** simulated capital only. `MANDATE.boundaries`: `liveTrading: false`, `realCapital: false`, `externalPublishing: false`. The office is an AI research and simulated-trading organization; it is not a licensed broker, investment adviser or fund manager and does not present itself as one.

## 1. Account

| Item | Value (IDR) | Source |
|---|---|---|
| Starting capital | 1,000,000 | `capital.amount` |
| Cash | 926,880.2375089815 | `account.cash` |
| Net asset value | 926,880.2375089815 | `account.nav` |
| Gross exposure | 278,401.40153423976 | `account.gross` |
| Committed notional | 278,401.40153423976 | `account.committedNotional` |
| Net signed position value | 0 | `account.net` |
| Leverage (notional ÷ NAV) | 0.3003639416052843 = 30.0364% | `account.leverage` |
| Realised P&L | −63,926.088804432016 | `account.realizedPnl` |
| Fees paid | 9,193.673686587099 | `account.feesPaid` |
| Drawdown | 0.07311976249101851 = 7.3120% | `account.drawdownPct` |
| Open positions | 2 | `account.openPositions`, `positions[]` |

## 2. The open book

| Symbol | Market | Side | Units | Entry `avgPriceIdr` | Mark `priceIdr` | Market value `valueIdr` | Unrealised `unrealisedPnlIdr` |
|---|---|---|---|---|---|---|---|
| GLD | etfs | sell (short) | 0.021799251923147474 | 6,385,572.37 | 6,385,572.37 | 139,200.70076711988 | 0 |
| XMRUSD | xmr | buy (long) | 0.02693058824350661 | 5,168,869.67 | 5,168,869.67 | 139,200.70076711988 | 0 |

Gross = 139,200.70076711988 + 139,200.70076711988 = **278,401.40153423976** = `account.gross` = `account.committedNotional`. ✔
Signed value = +139,200.70076711988 (XMRUSD buy) − 139,200.70076711988 (GLD sell) = **0** = `account.net`. ✔
Each open unit count traces to its opening order: GLD → `ord_mx9uqtf0007` (line 126), XMRUSD → `ord_mx9uqthk011` (line 44). Both marks equal entry price, so unrealised P&L is 0 on both legs by construction; the marks are the last traded prices in the file.

## 3. Order ↔ fill pairing

**30 orders** (`orders[]`, lines 42–1015), all `"status": "filled"`; **30 fills** (`fills[]`, lines 1016–1347), paired **1:1 by id** — the set of `orders[].id` equals the set of `fills[].orderId`, each appearing exactly once. **No order without a fill; no fill without an order.** Each fill mirrors its order on `symbol`, `side`, `units`, `priceIdr`, and its `at` equals the order's `createdAt` exactly.

## 4. Why cash equals NAV with two open positions

**The open notional is carried as committed exposure, not as a cash debit**, and the file says so three ways:

1. `account.committedNotional` (278,401.40153423976) sits *alongside* `account.cash` and equals Σ `positions[].valueIdr` — a commitment tracked next to cash, never subtracted from it.
2. The risk engine's own arithmetic (`orders[].riskApproval.measured`) uses the notional as a **numerator against** NAV: `ord_mx9uqthk011` (lines 63–72) has `postCommittedNotionalIdr` 278,401.40153423976 ÷ `nav` 927,158.6389105157 = `postLeverage` 0.3002737501981142.
3. **The arithmetic: NAV = cash + signed position value** → 926,880.2375089815 + 0 = 926,880.2375089815 = `account.nav`. ✔

**Cash == NAV is a coincidence of a flat book, not a rule.** The two legs have identical market values (both sized at `TRADING.positionPct` 0.15 of NAV) and opposite sides, so the signed sum is exactly 0. Gross exposure is still 278,401.40153423976 = **30.0364% of NAV**. Had the notional been debited, `account.cash` would read 648,478.83597474174 — it does not. That a "sell" opens a short is visible in the risk record: `ord_mx9uqtga009` (AAPL sell, `reduceOnly: true`, `postPositionPctOfNav: 0`) closed a long, while `ord_mx9uqtf0007` (GLD sell, `reduceOnly: null`, `postPositionPctOfNav: 0.1500469169968129`) opened a 15%-of-NAV short.

## 5. The capital identity

| Term | IDR | Source |
|---|---|---|
| Starting capital | 1,000,000 | `capital.amount` |
| less realised P&L | −63,926.088804432016 | `account.realizedPnl` |
| less fees | −9,193.673686587099 | `account.feesPaid` |
| **= NAV** | **926,880.2375089809** | vs `account.nav` 926,880.2375089815 |

The identity holds to **6×10⁻¹⁰ IDR** (one part in 1.5×10¹⁵ — double-precision rounding). Because the fee term is needed *and* the identity is exact, `account.realizedPnl` is **gross of fees**: had it been net, fees would double-count 9,193.673686587099 IDR and NAV would read ≈936,073.9111955680 (0.9919% of NAV high).

The decline is 73,119.762491019115 IDR = 7.3119762491019115%, matching `account.drawdownPct` 0.07311976249101851 to 6×10⁻¹⁶ — consistent with a peak of 1,000,000, but the snapshot contains **no `peak` field**; `capital.amount` is the only peak-like number in it.

## 6. Findings

**F1 — The fee total cannot be reproduced from the file's own order notionals.** `account.feesPaid` = 9,193.673686587099 IDR. The configured one-way cost (`COSTS.oneWayBps` = 20 bps = commission 10 + spread 5 + slippage 5) on the Σ `notionalIdr` of the 30 orders (3,697,126.7644305923 IDR) gives **7,394.253528861184 IDR**. Recorded fees are **1,799.4201577259146 IDR above that, +24.3354%**, an implied **24.867 bps** per fill against a configured 20 bps. Adding `COSTS.fxCostBps` (10) per fill gives 11,091.380368291777 IDR, overshooting the recorded total by 1,897.706681704678 IDR (+20.64% vs the recorded total) — neither reading matches. `fills[]` carries no fee field, so the extra 1,799.42 IDR cannot be attributed from this snapshot. The fees imply a charged notional of 4,596,836.8432935495 IDR at 20 bps — **899,710.0788629573 IDR (+24.3354%) more than the 3,697,126.7644305923 IDR of `notionalIdr` here**, consistent with `orders[]` holding only part of the ledger's turnover. *Unresolved from the permitted reads (§8).*

**F2 — `cash == NAV` must not be read as an unencumbered book.** It holds only because the 15%-NAV long XMRUSD and the 15%-NAV short GLD are exactly offset. Gross exposure stands at 278,401.40153423976 IDR (30.0364% of NAV) against a cash balance equal to NAV. Either leg closing moves NAV away from cash by ~139,200.70 IDR (15.0182% of NAV).

**F3 — NAV carries no mark-to-market on the open book.** `priceIdr` == `avgPriceIdr` on both positions, `unrealisedPnlIdr` = 0 on both, so NAV reflects fills and realised P&L only; a GLD or XMRUSD move since the fill is invisible in the reported NAV.

**F4 — No trade on the snapshot's own business day.** `risk.tradesToday` = 0 and no order carries a 2026-12-06 timestamp. The four most recent orders sit in one batch at 2026-12-05 10:27:42.399–.536 WIB (`ord_mx9uqtdr005`, `ord_mx9uqtf0007`, `ord_mx9uqtga009`, `ord_mx9uqthk011`; `createdAt` 1796441262399–1796441262536). 2026-12-05 is a Saturday, `CADENCE.businessDays` lists Monday–Friday only, and GLD/AAPL are `weekday` markets (`MARKETS.equities`/`MARKETS.etfs`); XMRUSD is `daily`. The file states no rule forbidding a weekend desk run, so this is recorded, not adjudicated.

**F5 — The last run was a no-op.** All four `decisions[]` entries are `"skipped"` ("already at target" for GLD and XMRUSD; "no entry signal" for IWM and AAPL), `refusals` empty, `refusalCount` 0. The four skipped decisions correspond exactly to the four strategies with `status: "promoted"` in the registry.

## 7. Limits check (business-config.js `RISK`)

Gross 30.0364% and leverage 0.3003639416052843 vs `maxGrossExposurePct` 1.0 / `maxLeverage` 2.0; per instrument 15.0182% vs `maxPositionPct` 0.2; drawdown 7.3120% vs `maxDrawdownPct` 0.25; 2 open vs `maxOpenPositions` 6; `risk.tradesToday` 0 vs `maxDailyTrades` 20; largest `orderPctOfNav` 0.1501368750990571 and largest `postPositionPctOfNav` 0.15052651158906522 vs `maxOrderNotionalPct` 0.2; smallest `notionalIdr` 5,070.136014965214 (`ord_mwu2xtwj001`) vs `minNotionalIdr` 5000; worst `dailyChangePct` −0.04851372589834912 (−4.8514%) vs `maxDailyLossPct` 0.05; `risk.killSwitch` false. **No limit is breached.** The snapshot's `risk.limits` matches `business-config.js` `RISK` field for field, so the enforced and the reported limits are the same numbers.

## 8. What could not be verified from the permitted reads

- **"Cash matches the ledger"** — the snapshot has no ledger field (no `ledger`/`peak` key exists in the file; the ledger `/home/stocks/state/portfolio.jsonl` was not read under this task's scope). Verifiable instead: `account.cash` == `account.nav` == the capital − realised − fees identity to 6×10⁻¹⁰ IDR.
- **The 1,799.42 IDR fee gap (F1)** — needs per-fill fee records or the fee-charging code; the snapshot keeps no fee breakdown.
- **Realised P&L (−63,926.088804432016)** — not re-derivable from the file: no cost-basis or per-fill P&L fields, so the closed legs (AAPL, XOM, NVDA, IWM, XLE, GLD) cannot be re-priced from the snapshot alone.
- **Whether `orders[]` is the complete order history** — it spans 2026-11-04 09:31 WIB (`ord_mw1i3kdg001`, `createdAt` 1793759510500) to 2026-12-05 10:27 WIB (`ord_mx9uqthk011`), ≈1 order/day over 31 days, with no truncation flag in the file.
- The `node portfolio.js reconcile` output quoted to me (`reconciled: true`, five checks ok) agrees with every figure above; the checks are re-derived here from the file's own fields, but the reconciliation itself is not reproducible from the snapshot alone.
