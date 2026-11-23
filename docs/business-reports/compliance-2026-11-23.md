# Compliance report — 2026-11-23

Source: `/home/stocks/state/business-snapshot.json`, `date` 2026-11-23, `generatedAt` 1795392729482.
Scope: simulated IDR ledger only (capital 1,000,000 IDR). The desk was not live-traded today and no
real capital is involved. "Enforced limit" below means the value recorded in the snapshot's
`risk.limits` — the file this report measures against. The desk code was not read for this report.

## 1. Orders placed today (2026-11-23)

**No orders were placed today.** Check: the `orders[]` array holds 27 orders, all with status
`filled`; the newest `createdAt` is 1795243670217 (2026-11-21), 41.4 h before `generatedAt`.
`risk.tradesToday` is 0, `fills[]` holds 27 rows matching those 27 orders and nothing newer, and the
four `decisions[]` entries are all `action: "skipped"` (`no entry signal` ×2, `already at target` ×2)
— no decision became an order.

Because no order was placed, there is no order-level risk approval to report for today. The book
state that the next order would have been measured against:

- NAV 929,954.26 IDR; cash 928,351.29; gross exposure 271,052.81; net 1,602.98.
- Leverage 0.2915x; drawdown 7.00%; realized P&L −63,738.22; fees paid 6,909.34.
- Open positions: 2 — AAPL long 0.02179093985297899 units, 136,327.90 IDR (14.66% of NAV);
  GLD short 0.022847996072243058 units, 134,724.92 IDR (14.49% of NAV).
- Kill switch: false.

## 2. Orders refused today

**No order was refused today.** `refusals` is `[]` and `refusalCount` is 0, so there is no refused
order and no rule to cite. `refusalCount` 0 is consistent with zero orders: nothing was submitted
and blocked.

Not the same record, and not an order refusal: five strategies carry a promotion `refused` block
stamped `2026-11-23T00:12:09Z` — IWM-mean_reversion-entry1-5-period10 (out-of-sample sharpe −0.01
below 0.5); JPM-mean_reversion-entry1-5-period10 (sharpe 0.41 below 1; out-of-sample 0.09 below 0.5);
XLE-trend-fast10-slow20 (out-of-sample −0.75 below 0.5); XOM-trend-fast10-slow40 (out-of-sample 0.32
below 0.5; 24 trades below 30); XOM-trend-fast15-slow20 (out-of-sample −0.10 below 0.5). All five are
`status: research`, none is promoted, none holds a position. These are promotion refusals by the
measured criteria, not order refusals by the risk engine.

## 3. Risk opened without a promoted strategy behind it

**Check: for every open position, is its strategy currently `promoted` with a passing validation?
Result: none fails.** No order opened risk today, and the two positions already open are backed:

- AAPL — AAPL-trend-fast10-slow20, `status: promoted`, promotedAt 1795392729211 by
  quality_assurance; validation pass (sharpe 1.02, held-out 1.20, 40 trades, 11 held-out,
  drawdown 12.4%).
- GLD — GLD-momentum-lookback30-threshold0, `status: promoted`, promotedAt 1795154863611 by
  out-of-sample-validation; validation pass (sharpe 1.49, held-out 1.48, 95 trades, 24 held-out,
  drawdown 13.9%).

The GLD short was opened by ord_mwokutrj005 at 1795154863663, 52 ms after that promotion was
recorded — the file can show the authorisation. For AAPL it cannot: see gap 1.

## 4. Hard limits as enforced, and measured values

| Hard rule | Enforced limit | Measured in this snapshot | Result |
|---|---|---|---|
| One instrument | 20% of NAV (`maxPositionPct` 0.2) | AAPL 14.66%, GLD 14.49% | PASS |
| Whole book | 100% of NAV (`maxGrossExposurePct` 1) | gross 271,052.81 = 29.15% | PASS |
| Leverage | 2x (`maxLeverage` 2) | 0.2915x | PASS |
| Drawdown | 25% (`maxDrawdownPct` 0.25) | 7.00% | PASS |
| Daily loss | 5% (`maxDailyLossPct` 0.05) | not measurable today — see gap 3 | NOT MEASURED |
| Open positions | 6 (`maxOpenPositions` 6) | 2 | PASS |
| Trades a day | 20 (`maxDailyTrades` 20) | 0 (`risk.tradesToday`) | PASS |
| One order | 20% of NAV (`maxOrderNotionalPct` 0.2) | no order today; largest ever 152,374.02 IDR = 15.51% of the NAV at that check | PASS |
| Minimum notional | 5,000 IDR (`minNotionalIdr`) | no order today; smallest ever 5,383.52 IDR | PASS |
| Kill switch | file `risk-kill-switch` | `killSwitch: false` | PASS |

No limit is reported looser than the value recorded in `risk.limits`. Historic high-water marks
stayed inside every rule: gross 74.96% and leverage 0.7496x with 5 open positions
(ord_mw4fm4yh011), 3 trades in a day (ord_mvy7m2pa007), worst recorded daily change −4.85%
(ord_mw4fm4yh011, 2026-11-06). All 27 orders' `riskApproval.warnings` arrays are empty.

## 5. Gaps and discrepancies found

1. **Order-level promotion provenance is lossy.** Only 1 of 27 orders carries a `backingStrategy`
   block, and `strategies[]` keeps one promotion cycle per strategy. The AAPL position (14.66% of
   NAV) was opened by ord_mwd8hwod005 at 1794468977581 (2026-11-12), but its strategy's only
   surviving promotion record is 1795392729211 (2026-11-23) — 10 days after the fill. Today's
   standing is correct (section 3); the file cannot show that the entry was authorised when it was
   made. This is a record defect, not a limit breach, and it is carried forward from the 02:25 note.
2. **Four validation records say `pass` while their own metrics contradict the quoted figures** —
   XLE-trend-fast10-slow20 (notes cite out-of-sample 2.2573, stored −0.7507),
   IWM-mean_reversion-entry1-5-period10 (1.2032 vs −0.0078), XOM-trend-fast15-slow20 (0.6079 vs
   −0.1015), JPM-mean_reversion-entry1-5-period10 (sharpe 1.007 vs 0.407). None is promoted now and
   none holds a position, so no risk rests on them, but a `pass` that contradicts its own metrics is
   a record-integrity defect.
3. **Daily loss is not measurable from this file.** There is no daily-P&L field, and with no order
   today there is no `riskApproval` carrying `dailyChangePct`. The 5% rule can only be evidenced
   historically: worst recorded −4.85% on 2026-11-06. Today's figure is unknown, not zero.
4. **The Sharpe basis used for promotion is inconsistent across records.** Most validations quote a
   full-sample or in-sample figure, but XMRUSD-mean_reversion-entry2-period30 is promoted on
   overall sharpe 1.08 while its stored in-sample sharpe is 0.69 (below the 1.0 floor); AAPL is
   promoted on an in-sample-style figure. XMRUSD holds no position and has no order, so no risk was
   opened on it — but the criterion is not applied on one stated basis.
5. **`demotions[]` is empty although strategies carry `demotedAt` stamps** (most recent:
   IWM-mean_reversion-entry1-5-period10 at 1795243670044, 2026-11-21; also XLE-trend-fast10-slow20,
   XOM-trend-fast10-slow40, XOM-trend-fast15-slow20, NVDA-mean_reversion-entry1-period20, and
   others). The demotion log does not cover the history the strategies record.
6. **Minor:** XOM-trend-fast10-slow30's promotion reason says "13 OOS trades" while its metrics
   record 16 out-of-sample trades; both clear the floor of 10. Also, three promotions are stamped
   today (XOM-trend-fast10-slow30 1795392729250, AAPL-trend-fast10-slow20 1795392729211, XMRUSD
   1795376571514) — the tradable set changed today even though no order was placed, so today's
   zero-trade day is a signal result, not an absence of desk activity.

## 6. Boundaries

- **Simulated trading only.** Capital is a simulated IDR ledger; every order is `source: "desk"`
  into the internal ledger. No broker, venue, exchange API, account number or live flag appears in
  the file, and nothing in it enables live trading or real capital. The `currency: "USD"` label on
  fills is a quote-currency tag on simulated fills, not real money.
- **No external publishing.** No export, publish, feed or webhook field exists in the file.
- **The desk's simulated gains are not revenue** and are not presented as such. The office's
  revenue line is service income paid in XMR to the owner's wallet, per D12/D13; the office holds no
  key, no custody and no client funds.
- **Not a licensed financial firm.** This office is not a licensed broker, investment adviser or
  fund manager, does not present itself as one, and provides no investment advice or custody. It
  runs a simulated research desk for its own account and publishes research only.

## 7. Verdict

CLEAR with exceptions recorded. Zero orders placed today and zero refused, so no order-level limit
could be breached; the book sits inside every enforceable rule (largest instrument 14.66% vs 20%,
book 29.15% vs 100%, leverage 0.2915x vs 2x, drawdown 7.00% vs 25%, 2 positions vs 6, 0 trades vs
20). No open risk lacks a promoted, passing strategy behind it. Daily loss could not be measured
today and is reported as unknown rather than passed; five record defects are listed above, none of
which opens risk or breaches a hard rule.
