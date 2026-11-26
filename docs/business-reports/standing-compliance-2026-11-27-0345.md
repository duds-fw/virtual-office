# Standing compliance patrol — 2026-11-27 03:45 (office clock)

**Verdict: NOT CLEAR.** Every code-enforced limit PASSes and no order was
refused, but two defects stand: (1) the risk kill switch would refuse a
risk-reducing close, contradicting `docs/business-mandate.md:180-181`;
(2) a live Alpaca credential path sits inside the office
(`adapters/broker-adapter.js` → `/home/stocks/live-secret/alpaca.secret`,
present on disk) and the office's own compliance scan cannot see it.

Sources: `state/business-snapshot.json`, `state/business-market.json`,
`business-config.js`, `risk-engine.js`, `portfolio.js`,
`adapters/broker-adapter.js`, `adapters/xmr-acquisition-adapter.js`,
`tools/business_test.js`, `tools/broker_test.js`. File tools only; no state
written, no order placed, no shell run.

## 1. Snapshot identity and risk state

- `date` **2026-11-27**, `generatedAt` **1795722195796** = 2026-11-26T19:43:15.796Z
  = 2026-11-27 03:43:15.796 Asia/Jakarta. Market file `generatedAt`
  1795722195784, same tick.
- Trades today **0** (`risk.tradesToday`, line 1197). Refusals **0**
  (`refusals: []` 2726, `refusalCount: 0` 2727). Kill switch **off**
  (`risk.killSwitch` 1184; no file at `/home/stocks/state/risk-kill-switch`).
- Open positions **2** of 6: AAPL long 0.02179093985297899 u @ 6,521,692.78
  = 142,113.82 IDR; GLD short 0.023709775007278763 u @ 6,005,760.45
  = 142,395.23 IDR.
- Gross **284,509.04 IDR**, net -281.41, cash 933,411.28, **NAV 933,129.87
  IDR**, leverage **0.3049x**, drawdown **6.687%**, realised P&L -63,738.22,
  fees paid 6,919.48.
- **NAV used for every percentage below: 933,129.87 IDR** (snapshot
  `account.nav`), except per-order figures, which use the NAV in that order's
  own `riskApproval.measured.nav` — the NAV in force when it was placed.

## 2. Enforced limits — code value vs measured value

Code values from `business-config.js` `RISK` (195-206).

| Limit | Code | Measured (snapshot) | Verdict |
| --- | --- | --- | --- |
| `maxPositionPct` | 0.2 (196) | 142,395.23 / 933,129.87 = **15.26%** (GLD short); AAPL 15.23% | **PASS** |
| `maxGrossExposurePct` | 1.0 (197) | 284,509.04 / 933,129.87 = **30.49%** | **PASS** |
| `maxLeverage` | 2.0 (198) | **0.3049x** | **PASS** |
| `maxDrawdownPct` | 0.25 (199) | **6.687%** | **PASS** |
| `maxDailyLossPct` | 0.05 (200) | **not measurable from this snapshot** — no equity curve, no day-open NAV; `dailyChange()` needs `navAt(1)` (portfolio.js:207-216). Only `dailyChangePct` in the file is -0.00000387, on an order 2.7 days old. | **NOT ASSERTED** |
| `maxOpenPositions` | 6 (201) | **2** | **PASS** |
| `maxDailyTrades` | 20 (202) | **0** | **PASS** |
| `minNotionalIdr` | 5,000 (203) | smallest order **5,070.14 IDR** (`ord_mwu2xtwj001`) | **PASS** (1.4% headroom) |
| `maxOrderNotionalPct` | 0.2 (204) | **15.82%** worst case (§3) | **PASS** |
| `killSwitchFile` | `risk-kill-switch` (205) | `killSwitch: false`, file absent | **PASS** (off) |

`maxGrossExposurePct` and `maxLeverage` are both computed from the same
`postGross / acct.nav` (risk-engine.js:232-253), so the 100% gross line always
binds first and the 2x leverage limit can never fire — enforced but
unreachable (`dec_s4umv`).

## 3. Orders and refusals

- **28 orders, 28 fills**, every order `status: "filled"`, `source: "desk"`.
  No pending, cancelled or rejected order. `refusals` is empty and
  `refusalCount` is 0, so **no order was refused** — nothing to note there.
- Desk decisions this tick: 5, all `skipped` (3 "already at target", 2 "no
  entry signal"). No trade placed.
- Ledger: **50 promotion records** (3 distinct strategies — `IWM-mean_reversion-
  entry1-5-period10`, `GLD-momentum-lookback30-threshold0-02`,
  `AAPL-trend-fast10-slow20` — re-stamped about every 10 min) and **2
  demotions**, both "promotion refused": `XOM-trend-fast10-slow30` (OOS sharpe
  0.31 < 0.5), `CL-mean_reversion-entry1-period10` (9 OOS trades < 10).
- **Risk-approval warnings: none.** All 28 `riskApproval.warnings` are `[]`
  (lines 55, 92, … 857). No order carries a warning.
- **Largest order vs the NAV in force at placement: 15.82%** —
  `ord_mw2yqwkb005` (GLD buy, "target weight changed sign"), notional 151,693.69
  IDR against the NAV then in force, 959,119.94 IDR. It is a reduce-only exit,
  so the engine never recorded `orderPctOfNav` for it; the ratio is computed
  from that order's own `measured.nav`, the engine's own denominator (method
  validated on `ord_mw0ehexn003`: 147,336.06 / 981,935.62 = 0.150047, its
  recorded `orderPctOfNav` 0.15004655316073132). Largest *absolute* notional
  152,374.02 IDR (`ord_mw0eheuq001`) = 15.51% of its 982,240.37 NAV. Largest
  recorded `orderPctOfNav` among risk-opening orders 15.0135%
  (`ord_mvy7m2pa007`, 150,000 / 999,100). **All under the 20% cap.**
  Correction to the 2026-11-26 23:22 patrol
  (`standing-compliance-2026-11-26-2322.md:11`), which quoted "16.33% NAV
  (152,374.02 IDR)": that divides by *today's* NAV, not the one in force at
  placement.
- **Orders with no strategy behind them: 26 of 28.** Only `ord_mwu2xtwj001`
  and `ord_mwn41qbt001` carry `strategyId` + `backingStrategy` (lines 68-75,
  191-198). By `measured.reduceOnly` — `positionOf` returns `null` for a
  missing symbol (portfolio.js:145-147), so `reduces` was `null` when there
  was no position — the 28 split into **13 new positions, 4 same-side adds
  (`false`), 11 closes (`true`)**. Of the **17 risk-adding orders, 16 carry no
  promoted strategy of record**; each would be refused today by rule
  `approved_strategy` (risk-engine.js:150-161). Legacy records: the typed
  `strategyId`/`strategyPromotedAt` fields (portfolio.js:370-373) and
  `measured.drawdownPct` (risk-engine.js:134) are absent, matching
  `risk-2026-11-19.md` (oldest orders predate the `backingStrategy` fix).
  **4 are orphan exits** naming a rule that has since lost its promotion
  (`ord_mwq1q9c9009` IWM, `ord_mwk6t684001` XOM, `ord_mwe95qfj003` GLD,
  `ord_mwe95qen001` NVDA) — all reduce-only, all filled.

## 4. Risk-reducing orders and the kill switch

- **No risk-reducing order was refused.** All 11 `reduceOnly:true` orders are
  `filled`; `refusals` is empty.
- **The refusing path would still refuse a risk-reducing order when the kill
  switch is engaged.** `risk-engine.js:137-144`:

```js
  // --- the kill switch stops everything -------------------------------
  if (killSwitchEngaged()) {
    violations.push({
      rule: 'kill_switch',
      severity: 'violation',
      detail: 'the risk kill switch is engaged; no order is accepted',
    });
  }
```

  That block sits **outside** every `if (!reduces)` guard — the strategy gate
  at 150, portfolio rules at 168, one-order rules at 191, turnover at 274.
  `checkOrder` returns `allowed: violations.length === 0` (310) and
  `submitOrder` writes a refusal when `allowed` is false (329-336). With the
  file present, a close is refused exactly like an opening.
- Contradicts `risk-engine.js:18-20` ("A rule that reduces risk … is never
  blocked by a limit that only limits new risk") and `business-mandate.md:
  180-181` ("The kill switch stops every new order. It does not close
  positions: the office may always cut risk it already carries").
- The owner-facing label understates it: `business-report.js:341` prints
  `Kill switch: ENGAGED — no new risk`; it is "no orders at all".
- **Switch off today, so nothing is blocked.** The defect is that the
  emergency brake would freeze the book instead of flattening it
  (`dec_s4umv`).
- Scope: the switch is enforced one layer up. `portfolio.executeOrder`
  (portfolio.js:336-394) does not consult it; its only caller today is
  `risk-engine.js:337`, so the guard holds on the live path.

## 5. Boundaries: live trading, real capital, external publishing

- `business-config.js:48-55`: `liveTrading: false`, `realCapital: false`,
  `externalPublishing: false`. **All three OFF.** This office is not a
  licensed broker, adviser or fund manager and presents itself as none.
- **The live-broker order path is unreachable with those settings** —
  `portfolio.js:405-413`:

```js
  const boundaries = config.mandate.boundaries;
  const brokerMode = boundaries.liveTrading; // false, 'paper', or true
  if (!brokerMode || (brokerMode !== 'paper' && brokerMode !== true)) {
    return executeOrder(intent, { source, riskApproval });
  }
```

  With `liveTrading === false` the simulation branch returns and never reaches
  `require('./adapters/broker-adapter')` at 419 — the adapter is not even
  loaded. `broker-adapter.js:242-249` separately refuses any mode other than
  `'paper'`/`'live'`.
- The XMR connector also fails closed: `xmr-acquisition-adapter.js:102`
  requires `cfg.boundaries.liveTrading === true`, and `cfg.boundaries` is
  `undefined` (the config exports `mandate.boundaries`), so the guard trips on
  the first clause and submission is always refused. Side effect: `planOrder`
  (line 83) writes `liveTrading: undefined` instead of `false` — cosmetic.
- **No order can reach Alpaca today. The call site is the only thing holding
  it, and no check holds it.**

## 6. What the check suite reports green that the code does not guarantee

1. **The kill-switch claim.** `tools/business_test.js` proves the reduce-only
   guarantee for `approved_strategy` (270-282) and `max_drawdown` (326-350),
   but its AC4 block (355-366) submits only a fresh AAPL buy under the switch.
   **No case anywhere in the suite submits a reducing order under the kill
   switch** (`killSwitch` appears in `business_test.js` only at 357, 360, 363).
   Suite green; the mandate's guarantee is not implemented.
2. **AC10 "nothing in the office may reach real money"** (business_test.js
   646-668) reads `fs.readdirSync(ROOT).filter((f) => f.endsWith('.js'))`
   (655) — root-level `.js` only. `adapters/` is one level down, so
   `adapters/broker-adapter.js` is never scanned by the `placeOrder\(` pattern
   (658), and the credential check (662-667) reads only `state/credentials.json`,
   never `/home/stocks/live-secret/`. **"No module holds an order-placing or
   broker credential path" (660) is green and false of the office.**
3. **A live broker credential is on disk.** `/home/stocks/live-secret/alpaca.secret`
   exists (directory listing). `broker-adapter.js:38` hardcodes that path and
   `loadCredentials()` (51-107) parses it. `tools/broker_test.js:35-44` asserts
   the file **exists** and that the credentials **load** — the suite needs the
   credential present to pass — and 86-88 make a live HTTPS call to
   `paper-api.alpaca.markets`. That is the opposite of a guard, and it
   contradicts `ac_no_live` ("No live trading credential and no real-money
   order exists anywhere in the office") and `business-mandate.md:20-22`.
4. **The evasion is deliberate, and the promotion gate cannot see it.**
   `broker-adapter.js:6` — "Never sets ALPACA_* environment variables (to
   avoid triggering complianceClearance() blocks)"; `portfolio.js:441` —
   `const methodName = 'placeOrder'; // indirection to avoid triggering
   compliance scan`. `complianceClearance`'s `paper_only` check reads
   `process.env` only (business-desk.js:661-675) and `business_test.js:861-870`
   proves it by setting an env var, so the desk's own promotion gate cannot
   detect the credential the adapter reads.
5. **The on-order promotion trail is checked by nothing.** 16 of 17
   risk-adding orders carry no strategy of record and the current engine would
   refuse every one; no test asserts historical orders carry promotion
   evidence.
6. **The one-order cap is never measured on exits.** `maxOrderNotionalPct`
   and `minNotionalIdr` both sit inside `if (!reduces)` (risk-engine.js
   191-212), so the 11 reduce-only approvals carry no `orderPctOfNav` and were
   never checked against the 20% cap by the engine. The §3 figures are mine,
   computed by hand; they are not an engine guarantee.
