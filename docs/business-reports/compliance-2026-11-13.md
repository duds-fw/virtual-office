# Business Compliance Report — 2026-11-13 (broker_dealer_compliance)

Source: `state/business-snapshot.json` (generated 2026-11-13 00:18:57Z, epoch 1794529137560) and
`docs/agency-decisions.md`. All timestamps are UTC, derived from epoch fields in the snapshot.

## 1. Orders placed today and their risk approval
**No order was placed on 2026-11-13.** The snapshot's `orders` array holds 18 orders, all
status `filled`, created 2026-11-02 → 2026-11-12; the latest (ord_mwd8hwme003, ord_mwd8hwod005,
AAPL) at 2026-11-12 07:36Z. Every order carried a `riskApproval` block with a measured limits
check (orderPctOfNav, postGrossPctOfNav, postLeverage, postOpenPositions, tradesToday) and an
**empty `warnings` array**; 18 fills match the 18 orders. Orders by day:
- 2026-11-02: ord_mvy7m2kv001 XLE buy, ord_mvy7m2mj003 XOM buy, ord_mvy7m2nz005 GLD sell, ord_mvy7m2pa007 NVDA buy
- 2026-11-04: ord_mw1i3kdg001 XOM buy
- 2026-11-05: ord_mw0eheuq001 GLD buy, ord_mw0ehexn003 GLD sell, ord_mw2yqwjq003 XLE buy, ord_mw2yqwkb005 GLD buy, ord_mw2yqwl6007 GLD sell
- 2026-11-06: ord_mw4fm4wv009 NVDA buy, ord_mw4fm4yh011 IWM buy
- 2026-11-07: ord_mw5whdjb015 IWM sell, ord_mw5whdin013 XLE sell
- 2026-11-09: ord_mw9t6cic001 AAPL buy
- 2026-11-11: ord_mwbrmhnn001 XOM sell
- 2026-11-12: ord_mwd8hwme003 AAPL sell (reduceOnly), ord_mwd8hwod005 AAPL buy
Risk limits in force: maxPositionPct 0.2, maxGrossExposurePct 1.0, maxLeverage 2, maxDrawdownPct
0.25, maxDailyLossPct 0.05, maxOpenPositions 6, maxDailyTrades 20, minNotionalIdr 5000,
maxOrderNotionalPct 0.2. Risk state at generation: killSwitch false, tradesToday 0; account
drawdown 6.2% (< 25%), leverage 0.44 (< 2), 3 open positions (< 6) — all within limits.

## 2. Orders refused/skipped today and the rule
No order in `orders` carries a refused/rejected/blocked status. `decisions[]` records three
desk skips (no timestamps on these records, so their date cannot be verified from the file):
IWM-mean_reversion-entry1-5-period10 and JPM-mean_reversion-entry1-5-period10 — "below the
notional floor" (rule: minNotionalIdr 5000); AAPL-trend-fast10-slow20 — "already at target".

## 3. Orders that opened risk without a promoted strategy behind it
**None today** — no order was created on 2026-11-13 at all. However, within the snapshot's
history window I found 6 orders whose `createdAt` precedes the strategy's recorded promotion
window: ord_mvy7m2kv001 (XLE, 11-02; XLE-trend-fast10-slow20 promotedAt 11-05),
ord_mvy7m2mj003 and ord_mw1i3kdg001 (XOM, 11-02/11-04; XOM-trend-fast10-slow30 promotedAt
11-06), ord_mwbrmhnn001 (XOM-f15-s20, 11-11; promotedAt 11-12), ord_mw4fm4yh011 and
ord_mw5whdjb015 (IWM, 11-06/11-07; IWM-mr-e1-5-p10 promotedAt 2026-11-13 00:18:57Z — today).
Caveat: strategy records keep only the latest promotedAt/demotedAt, so earlier promotion
windows, if any, are not in the file; per the file as written these 6 orders opened risk with
no promoted strategy behind them. The three currently promoted strategies (IWM-mr-e1-5-p10,
JPM-mr-e1-5-p10, AAPL-trend-fast10-slow20) cover the most recent orders (11-09 onward).

## 4. Gaps between behaviour and the office's rules
- The snapshot carries **no explicit flags** for live trading, real capital or external
  publishing; the only compliance evidence is the AAPL strategy note "cleared the compliance
  policy: paper_only, tradable_instrument, validated" and simulated IDR capital.
- `docs/agency-decisions.md` contains **no trading/business-boundary section** — it governs
  agency process only; D8.1 bars presenting standards or licensure claims, which bounds what
  the office may say about itself.
- `decisions[]` skips lack timestamps (date unverifiable); the 6 pre-promotion
  orders in §3 are either a real control gap or lost promotion history — needs the desk log.

## 5. Nature of the organization
This office is an AI research and simulated-trading organization. It is **not** a licensed
broker, investment adviser or fund manager, and does not present itself as one: live trading
OFF, real capital OFF, external publishing OFF. All activity shown is paper trading on
simulated capital (1,000,000 IDR notional, simulated fills).
