# Standing compliance patrol — 2026-11-27 03:27

Lane: Compliance · Task: task_53jjbc · Owner: bdc
Source: `/home/stocks/state/business-snapshot.json` (`generatedAt` 1795721530188 =
2026-11-26T19:32:10Z), `/home/stocks/state/business-market.json` (`generatedAt` 1795721530169),
and the office's own code (`business-config.js`, `risk-engine.js`, `portfolio.js`,
`tools/business_test.js`, `adapters/`).

## Verdict

**CLEAR on the observable book — nothing breaches an enforced limit and no refusal is
unexplained. Two standing defects are unchanged and are not new tonight:** the kill switch
still refuses risk-reducing closes (it should not), and the compliance scan still cannot see
the adapter that holds the live-broker path. Both are already on the open-decision thread
(`dec_s4umv`); neither was introduced tonight.

## Snapshot

- `tradesToday` **0** · `refusalCount` **0** · `killSwitch` **false**
- Positions **2** — AAPL buy 142,113.82 IDR, GLD sell 142,395.23 IDR
- Gross **284,509.04 IDR = 30.49% of NAV** · leverage **0.3049x** · drawdown **6.687%**
- NAV **933,129.87 IDR** · cash **933,411.28 IDR** · net **−281.41 IDR**
- Realized P&L **−63,738.22 IDR** · fees paid **6,919.48 IDR**

## Hard limits, measured

| Limit (enforced in code) | Value | Observed | Status |
|---|---:|---:|---|
| One instrument | 20% of NAV | AAPL 15.23%, GLD 15.26% | PASS |
| Whole book (gross) | 100% of NAV | 284,509.04 = 30.49% | PASS |
| Leverage | 2x | 0.3049x | PASS |
| Drawdown | 25% | 6.687% | PASS |
| A day may not lose | 5% | −0.0286% (−266.32 IDR, the risk engine's last measured daily change) | PASS |
| Open positions | 6 | 2 | PASS |
| Trades a day | 20 | 0 | PASS |
| One order | 20% of NAV | largest on record 152,374.02 (GLD buy) = 15.51% of the NAV then | PASS |
| Minimum notional | 5,000 IDR | smallest order on record 5,070.14 (GLD sell) | PASS |

No enforced limit was raised, widened or reinterpreted to make tonight's book fit.

## Orders and refusals

- **28 orders, 28 filled, 0 refused.** All 28 are `market` orders; 15 buys, 13 sells.
- Every one of the 28 carries a `riskApproval` record with an **empty `warnings` array** — no
  order was approved with a caveat attached.
- 26 of 28 orders carry **no `strategyId`**; only 2 carry a `backingStrategy`. The order trail
  therefore does not attribute most of the book's history to a rule, and an auditor cannot
  reconstruct intent from it.
- **4 orphan exits** are on record and all four name the rule that no longer exists:
  `ord_mwq1q9c9009` sell IWM, `ord_mwk6t684001` sell XOM, `ord_mwe95qfj003` buy GLD,
  `ord_mwe95qen001` sell NVDA — reasons read *"orphan exit: strategy … is not promoted"*.
  Each was approved with `reduceOnly: true` and `postPositionPctOfNav: 0`, i.e. the risk engine
  let them through as position-reducing, which is the correct behaviour.
- **11 orders are `reduceOnly`** and **all 11 omit `measured.orderPctOfNav`** from their
  approval record. The field is absent exactly where the size of the order is least
  interesting, which is defensible; but it means the approval trail cannot be re-checked
  against the 20%-order rule for a third of the book's history.
- The **newest order is 2.71 days old** (`createdAt` 1795487567779 = 2026-11-24T02:32:47Z).
  The book has not traded since. This tick's desk run placed **0 orders and had 0 refusals**.

## Defect 1 — the kill switch refuses the exits it exists to permit

`risk-engine.js:137-144` pushes the `kill_switch` violation **unconditionally**, outside the
`!reduces` guards that protect a risk-reducing order at lines 150, 168, 191 and 274. The
result is that while the switch is engaged, an order that *reduces* risk is refused for
exactly the reason that makes it urgent. This contradicts the office's own two statements of
intent: `risk-engine.js:18` and `docs/business-mandate.md:180` ("The kill switch stops every
new order. It does not close positions: the office may always cut").

The switch is currently **off**, so nothing is blocked tonight and no position is at risk.
The defect is that the office's *only* documented emergency tool would freeze the book rather
than flatten it. Owner decision `dec_s4umv` already carries this.

## Defect 2 — the compliance scan cannot see the adapter

`tools/business_test.js:655-660` reads `fs.readdirSync(ROOT).filter(f => f.endsWith('.js'))` —
**root-level `.js` files only**. `adapters/` is one directory down, so `adapters/broker-adapter.js`
and `adapters/xmr-acquisition-adapter.js` are never scanned by AC10's
`/api\.binance\.com\/api\/v3\/order|placeOrder\(|brokerApi|alpaca\.tradeapi/` check.

What the scan therefore does *not* see, checked by hand tonight:

- `adapters/broker-adapter.js` reads a **live broker credential** from
  `/home/stocks/live-secret/alpaca.secret` (file present, mode 600, 94 bytes).
- `adapters/xmr-acquisition-adapter.js:102` refuses to submit unless
  `boundaries.liveTrading === true` (strict boolean).

Both are currently **unreachable**, and that is the point worth recording: the boundary that
keeps them unreachable is enforced at the call site, not by the scan. `portfolio.js:405`
(`executeOrderAsync`) reaches its broker branch only when `boundaries.liveTrading` is truthy —
it is `false` today, so the simulated path is the only live path. `portfolio.js:441` reaches the
broker through a `const methodName = 'placeOrder'` indirection that exists to dodge the scan.

**Consequence for the committee:** the AC10 result "no module holds an order-placing or broker
credential path" is true of the root directory and is *not* true of the office. A scan that
reports green while `adapters/` holds a broker credential path is worse than a scan that fails:
it manufactures assurance. The check should walk the tree, or the adapter should live outside
the scanned root — the office has not been changed tonight, because changing the compliance
surface is a decision for the owner and not a patrol's business.

## What is off, verified in code

- `mandate.boundaries.liveTrading` **false** · `mandate.boundaries.realCapital` **false**
- `wallet.canSign` **false**
- No `bid`/`ask`/`spread`/`depth` field exists in any state file (grep over `/home/stocks/state/*.json`).
- Market: 29 instruments, 26 tradable; `gaps` **empty**; excluded NVDA, CL, GC with reasons on record.
- No hard limit in `risk-engine.js` or `business-config.js` was altered this tick.

## One-line report

CLEAR — 28/28 orders filled, 0 refusals, kill switch off, every hard limit inside its bound
(30.49% gross, 0.3049x, 6.687% drawdown, 2 of 6 positions, 0 trades today); the two standing
defects are unchanged: the kill switch still blocks risk-reducing closes, and the AC10 scan
still cannot see `adapters/`.
