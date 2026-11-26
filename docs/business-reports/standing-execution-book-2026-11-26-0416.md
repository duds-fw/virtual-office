# Standing execution-book patrol — 2026-11-26 04:16 UTC

**Task** `task_me26ki` · **Owner role** trader (Execution Trader) · **Mode** observe only — this patrol places no order.
**Simulated paper book: live trading OFF, real capital OFF, external publishing OFF.**

Sources and their own timestamps:
- `state/portfolio.json` (ledger: orders, fills, positions, cash, `peakNav`) — newest order/fill `createdAt`/`at` 1795487567779 = 2026-11-24 02:32:47Z; file `createdAt` 1793560499531.
- `state/business-snapshot.json` (account, positions, orders, fills, risk, decisions) — `generatedAt` 1795666592552 = 2026-11-26 04:16:32.552Z, `date` 2026-11-26.
- `docs/business-reports/standing-positions-2026-11-26-0353.md` (previous patrol) — cites snapshot 1795665225655 = 2026-11-26 03:53:45Z, 22m 48s earlier.
- Desk run this tick — 2026-11-26T04:16:32Z: 0 orders placed, 5 decisions, all skipped.

## Execution record — 28 orders, 28 fills, 6 instruments

28 `ord_` and 28 `fil_` records; instruments AAPL, GLD, IWM, NVDA, XLE, XOM. Every order is `type: market`, `source: desk`, `status: filled`; every fill is full size at its own order price and links 1:1 by `orderId`. Nothing dated today; `tradesToday` 0 of 20; `refusals` [] and `refusalCount` 0.

| Symbol | Orders buy/sell | Status | Fill prices behind those orders (IDR, each fill full size) |
|---|---|---|---|
| AAPL | 3 = 2/1 | 3 filled | buys 6,196,897.00, 6,463,575.25; sell 6,463,575.25 |
| GLD | 8 = 3/5 | 8 filled | buys 6,558,884.40, 6,636,964.75, 6,752,871.21; sells 5,883,337.14, 6,120,721.98, 6,456,695.44, 6,558,884.40, 6,752,871.21 |
| IWM | 6 = 3/3 | 6 filled | buys 4,824,921.42, 4,896,337.62, 4,915,812.55; sells 4,686,468.43, 4,930,770.48, 4,953,427.00 |
| NVDA | 3 = 2/1 | 3 filled | buys 3,281,330.40, 3,713,806.72; sell 3,157,542.75 |
| XLE | 3 = 2/1 | 3 filled | buys 1,151,554.08, 1,270,722.96; sell 1,115,322.00 |
| XOM | 5 = 3/2 | 5 filled | buys 3,112,414.55, 3,218,592.02, 3,398,213.00; sells 2,970,657.14, 3,046,879.33 |

Desk decisions at 04:16:32Z, all `skipped`, none ordered: GLD-momentum-lookback30-threshold0 "already at target"; IWM-mean_reversion-entry1-5-period10 "no entry signal"; AAPL-trend-fast10-slow20 "already at target"; XMRUSD-mean_reversion-entry2-period30 "no entry signal"; GLD-momentum-lookback30-threshold0-02 "already at target".

## Open positions — 2 of 6

| Symbol | Side | Units | Entry avg | Mark | Value | % NAV | Unrealised | Open fill(s) behind the leg |
|---|---|---|---|---|---|---|---|---|
| AAPL | buy | 0.02179093985297899 | 6,463,575.25 | 6,521,692.78 | 142,113.82 | 15.2298% | +1,266.44 | `fil_mwd8hwod006` 0.02179093985297899 @ 6,463,575.25 |
| GLD | sell | 0.023709775007278763 | 6,112,093.76 | 6,005,760.45 | 142,395.23 | 15.2600% | +2,521.14 | `fil_mwokutrj006` 0.022847996072243058 @ 6,120,721.98 + `fil_mwu2xtwj002` 0.0008617789350357057 @ 5,883,337.14 |

Entry averages are derived from the open fills and tie to the ledger: AAPL = its one open buy fill's price; GLD = units-weighted (139,846.23175833176 + 5,070.136014965214) / 0.023709775007278763 = 6,112,093.755795173, equal to the ledger's `positions[].avgPriceIdr` (6,463,575.25 / 6,112,093.755795173). The snapshot's `positions[].priceIdr` is the mark, not the entry. Unrealised: AAPL (6,521,692.78 − 6,463,575.25) × units = +1,266.44; GLD (6,112,093.755795173 − 6,005,760.45) × units = +2,521.14. All IDR.

## Execution quality — recorded, and undefined

Recorded per order: id, symbol, side, units, type, reason, source, status, `priceIdr`, `notionalIdr`, `createdAt`, `riskApproval`. Per fill: id, `orderId`, symbol, side, units, `priceIdr`, currency, `at`. That is the decided price and size, not market microstructure.

Absent from every order and fill record: spread, quote, bid/ask, depth, volume, slippage, impact. **Spread, impact and slippage are UNDEFINED in this simulation — not small, not zero.** All 28 fills print the order's own price, and the AAPL round trip prints one identical price on both sides (buy and sell of 0.022803830513232964 at 6,463,575.25), so the book cannot separate a good fill from a bad one. Not measurable from the recorded data: arrival slippage against any pre-trade quote, spread paid, market impact, per-fill fee (only book-level `feesPaid` 6,919.48 exists), and today's day-loss (no daily-change field in the account).

## Reconciliation — 5 of 5 ok

| Check | Basis in the files | Result |
|---|---|---|
| NAV = cash + signed position value | 933,411.2827094197 + 142,113.81510858733 − 142,395.22901711328 = 933,129.8688008938 = `account.nav` | ok |
| Cash vs the ledger | snapshot `account.cash` = `portfolio.json` cash = 933,411.2827094197 | ok |
| AAPL priced | `priceIdr` 6,521,692.78 ≠ 0 | ok |
| GLD priced | `priceIdr` 6,005,760.45 ≠ 0 | ok |
| Drawdown vs the 1,000,000 peak | (1,000,000 − 933,129.8688008938) / 1,000,000 = 0.06687013 = `account.drawdownPct`; ledger `peakNav` 1,000,000 | ok |

`reconciled: true`. Gross 284,509.0441257006 = 30.4898% of NAV (0.3049x leverage).

## Delta vs the 03:53 patrol

- New orders 0, new fills 0, new risk refusals 0; the 04:16:32Z run placed 0 orders.
- Marks did not move: AAPL 6,521,692.78 → 6,521,692.78; GLD 6,005,760.45 → 6,005,760.45.
- Account did not move: NAV 933,129.87, cash 933,411.28, gross 284,509.04, net −281.41, leverage 0.3049x, drawdown 6.69%, realised −63,738.22, fees 6,919.48, unrealised +1,266.44 and +2,521.14, 2 of 6 positions, 0 of 20 trades — identical to 03:53.
- Did not move at all: the same 28 orders / 28 fills over the same 6 instruments, the same 2 legs with the same units and entry averages, both marks, the limit set, kill switch off.
- What changed is only the strategy side of the tick: the 5 skipped decisions above, and 6 `strategies[].validation.refused` entries stamped 2026-11-26T04:16:32Z (XLE-trend-fast10-slow20 OOS sharpe −1.14; XOM-trend-fast10-slow30 0.31; XOM-trend-fast15-slow20 −0.36; XOM-trend-fast10-slow40 0.02 + 24 trades; JPM-mean_reversion-entry1-5-period10 sharpe 0.55; CL-mean_reversion-entry1-period10 9 OOS trades). Those are promotion refusals, not order risk refusals, and they placed no order.

## Exceptions and risks — none on the book, and the ledger shows why

- Not fully filled: none — all 28 orders `filled`, each with exactly one fill of equal units at an equal price, 1:1 by `orderId`. No partial, pending, cancelled or rejected order.
- Unpriced symbol: none; both legs carry a mark.
- Reconciliation mismatch: none (5 of 5 ok).
- Outside a hard limit: none — all 28 orders carry `riskApproval.warnings: []`; largest recorded `orderPctOfNav` 15.0135% (`ord_mvy7m2pa007`) against the 20% single-order cap; smallest notional 5,070.14 IDR (`ord_mwu2xtwj001`) against the 5,000 IDR floor; largest 152,374.02 IDR (`ord_mw0eheuq001`, reduce-only). Reduce-only exits carry no `orderPctOfNav`, so their size against the cap is not measurable from the recorded data.
- Book vs limits now: AAPL 15.2298% and GLD 15.2600% of NAV against the 20% cap; gross 30.4898% < 100%; leverage 0.3049x < 2x; drawdown 6.6870% < 25%; 2 positions ≤ 6; 0 trades ≤ 20; kill switch off.
- Watch: two historical approvals recorded daily change −4.8514% (`ord_mw4fm4yh011`) and −4.8498% (`ord_mw4fm4wv009`) against the 5% day-loss ceiling — near it at the time; today's day-loss is not measurable (no daily-change field).
- Data quality: the equity curve's own `date` labels do not match their timestamps (the point labelled 2026-11-24 carries t = 2026-11-23 16:52:19Z and the current cash), so I dated everything from order/fill timestamps and the snapshot's `generatedAt`, not from curve labels.

**Closing — simulated execution only: no live broker, no real capital, no external publishing; this patrol placed 0 orders and recommended none.**
