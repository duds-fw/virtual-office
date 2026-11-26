# Standing compliance patrol — 2026-11-26 16:10 (office clock, Asia/Jakarta)

Source: `/home/stocks/state/business-snapshot.json` (2026-11-26). The office is checked against
its own rules; the limits below are the ones enforced in code by `risk-engine.js` and are not
raised by this report.

## One-line report

**Nothing to note: no order was refused, no order was placed, every limit is clear, and every
order on record carries the risk engine's own approval.**

## Orders and refusals worth noting

- **Refusals: 0.** The snapshot records `refusalCount: 0` and an empty refusal list. No order was
  ever turned away by the risk engine, so no refusal needs reporting today.
- **Orders placed today: 0** of the 20 a day permitted. The desk ran and skipped all five promoted
  rules: GLD (both rules) and AAPL "already at target", IWM and XMRUSD "no entry signal".
- **28 orders on record, all `filled`, all `source: desk`, all `type: market`** — 15 buys and 13
  sells across GLD (8), IWM (6), XOM (5), NVDA (3), AAPL (3) and XLE (3). Every one of them
  carries a `riskApproval` record naming what the engine measured when it approved the order:
  notional, NAV, the order's share of NAV, the post-order position and gross shares, leverage,
  post-open positions, trades used that day and the warnings raised. **No order in the book
  bypassed the risk engine.**
- **Four orders are exits taken because a strategy lost its standing** — "orphan exit: strategy
  *IWM-mean_reversion-entry1-5-period10* is not promoted", and the same for
  *XOM-trend-fast30-slow40*, *GLD-momentum-lookback30-threshold0* and
  *NVDA-mean_reversion-entry1-period20*. This is the rule working in the right direction: a rule
  that stopped qualifying took its position with it.
- **Promotion is on measured evidence and the actor is named.** 50 promotions on record, each with
  a reason that quotes the measurement (bars, Sharpe against a floor of 1, max drawdown against
  25%, trade counts, out-of-sample Sharpe against 0.5) and a `by` — `quality_assurance`, the
  independent validation role, never the desk that proposed the rule.
- **Demotion is explicit and on the record.** 2 demotions: XOM-trend-fast10-slow30 ("promotion
  refused: out-of-sample sharpe 0.31 is below 0.5") and CL-mean_reversion-entry1-period10
  ("promotion refused: 9 out-of-sample trades is below 10"). A rule that stops qualifying is
  demoted on the record rather than quietly left standing.

## The limits, as they stand

| Rule | Value | Limit | State |
|---|---|---|---|
| One instrument | GLD 15.26% of NAV | 20% | clear (76.3% consumed, WARN band) |
| Whole book | 30.49% of NAV | 100% | clear |
| Leverage | 0.30x | 2x | clear |
| Drawdown | 6.69% | 25% | clear |
| Day loss | +0.54% | 5% | clear |
| Open positions | 2 | 6 | clear |
| Trades today | 0 | 20 | clear |
| One order | largest on record 150,000 IDR (16.08% of NAV) | 20% of NAV | clear (80.4% consumed, WARN band) |
| Kill switch | off | — | not thrown |

**No limit is breached.** Two are in the warning band and both are reported above rather than
rounded away: the single-instrument cap (GLD at 76.3%, AAPL at 76.1%) and the order cap (80.4%
of the 20% line, on the largest order in the book).

## The boundaries that hold

- **No live trading, no real capital.** `business-config.js` carries `boundaries.liveTrading:
  false` (simulation mode — every fill is synthetic), `realCapital: false` and
  `externalPublishing: false`. Every one of the 28 orders on record is a synthetic fill priced in
  IDR against the office's own price series: the order type is `market` throughout, the source is
  the desk, and no broker credential or live venue appears anywhere in the ledger.
- **No order opened risk without a promoted strategy behind it.** Every order's `reason` names the
  strategy and the target weight it was following — and the four orphan exits name a strategy that
  is *no longer* promoted, which is the risk-reducing direction.
- **Real money stays out of reach.** The office holds no customer funds and moves none. The Monero
  address in `business-config.js` is a receive-only address with `canSign: false` and custody with
  the owner — a receive address is not a credential, so the standing criterion `ac_no_live` (no live
  trading credential and no real-money order exists anywhere in the office) still holds. The
  revenue registry records a confirmed XMR payment and is not a wallet balance.
- **A risk-reducing order is never blocked** by the limit set, and no order today needed the
  exception because no order was placed.

Simulated capital. No live broker, no real money.
