# Live risk limits, sized to capital — 2026-11-26

Task: task_4o6jor (size the live risk limits from the capital, and prove the kill switch).
Role: rm (Market Risk & Limits). Owner decision: D14, 2026-11-26 (`docs/agency-decisions.md:873-918`).
Sources read: `business-config.js`, `risk-engine.js`, `portfolio.js`, `site-paths.js`, `site.json`,
`business-desk.js`, `business-report.js`, `market-data.js`, `adapters/broker-adapter.js`,
`server.js`, `tools/business_test.js`, `tools/test-state.js`, `docs/business-mandate.md`,
`docs/business-reports/risk-model-2026-11-26.md`, `/home/stocks/state/market/fx-usdidr.json`.
This is a document. It changes no code, no configuration and no boundary.

## 1. Scope and standing of this sheet

This sheet sizes the risk limits the office would run under if the owner took D14 from paper to
live capital on a broker account, and it proves the kill switch from the code and from the
existing test suite, so that the switch is exercised before a first live order rather than
after one. It is a recommendation to the owner, written by the role that owns the risk engine.
It does not authorise anything, it does not enable anything, and every number in it that
describes a live band is a proposal for a **separate, owner-authorised account** that does not
exist yet.

**The hard constraints, repeated in full:**

- The office's enforced limits in `business-config.js` and `risk-engine.js` are **UNCHANGED** by
  this document. The simulated book still runs at one instrument 20% of NAV, whole book 100% of
  NAV, leverage line 2x, drawdown 25%, daily loss 5%, 6 open positions, 20 trades a day, one
  order 20% of NAV. **Nothing here raises an enforced limit and no number in this file may be
  read as a relaxation of them.**
- The USD 500 / 2000 / 10000 numbers are **RECOMMENDATIONS to the owner for a separate
  account**, usable only if the owner separately authorises live trading and real capital. Live
  trading, real capital and external publishing remain **OFF** in this office
  (`business-config.js` boundaries: `liveTrading` false at line 49, `realCapital` false at line
  54, `externalPublishing` false at line 55).
- This document changes no code, no configuration and no boundary. It writes one file:
  `docs/business-reports/live-risk-limits-2026-11-26.md`.
- Report honestly: where the code does something other than what the brief suggests, **the code
  wins and this document writes what the code does.**
- One stated FX assumption converts the USD bands to IDR: **1 USD = 16,000 IDR**. This is an
  assumption to be confirmed, **not a market rate I verified**. The office's own cached rate on
  the day of writing was 18,341 IDR/USD (`/home/stocks/state/market/fx-usdidr.json`, dated
  2026-11-26), and `market-data.js:924-960` uses that rate to value every position. At 18,341 the
  IDR figures in section 4 are 14.6% higher than the tables show; the USD figures do not move.

The one prior document on this subject, `docs/business-reports/risk-model-2026-11-26.md`, is the
accepted review of the enforced limits. This sheet is consistent with it, and where the two
touch, that review already flagged the same three defects (gap 2, the dead 2x leverage line;
gap 3, the kill switch blocking closes; gap 4, `priceable` blocking closes).

## 2. The enforced limits today

All ten hard limits live in one block, `business-config.js:195-206` (`RISK`). The risk engine
reads that block on every order (`risk-engine.js:105`) — no agent can change it, and no number
in this document changes it.

| Limit | Value | Enforced at | What it stops |
|---|---|---|---|
| One instrument (`maxPositionPct`) | 0.20 of NAV | `business-config.js:196` → `risk-engine.js:214-229` | An order that would leave one instrument above 20% of NAV. The **post-order** value is measured, and the rule is **not** exempt for closes, so a partial close of an already-over-cap position can itself be refused. |
| Whole book (`maxGrossExposurePct`) | 1.00 of NAV | `business-config.js:197` → `risk-engine.js:231-243` | Any order that would take gross notional past 100% of NAV. **This is the rule that actually binds the book.** |
| Leverage (`maxLeverage`) | 2.00 | `business-config.js:198` → `risk-engine.js:244-254` | **Nothing the gross rule has not already stopped.** Both compare the same number (`postGross / nav`, lines 233 and 244) against 1.0 and 2.0; the gross check runs first (line 235) and fires at 1.0. The 2x line is dead text (accepted review, gap 2). |
| Drawdown (`maxDrawdownPct`) | 0.25 | `business-config.js:199` → `risk-engine.js:168-177` | New risk once NAV is 25% below the peak (`portfolio.js:188`; `peakNav` is a high-water mark over the equity curve, `portfolio.js:103,556`, and it **never resets**). Closes are exempt. |
| Daily loss (`maxDailyLossPct`) | 0.05 | `business-config.js:200` → `risk-engine.js:178-187` | New risk once the day's change is at or past −5%. The day's change is measured against the NAV recorded one day earlier (`portfolio.js:207-216`) and reads 0% while there is no such point — so on the first day of a fresh account the brake cannot fire. Closes are exempt. |
| Open positions (`maxOpenPositions`) | 6 | `business-config.js:201` → `risk-engine.js:256-269` | A 7th position. But 6 positions × 20% = 120% of NAV, which the 100% gross cap forbids, so **the effective cap is 5**. |
| Trades a day (`maxDailyTrades`) | 20 | `business-config.js:202` → `risk-engine.js:271-282` | The 21st order of the Jakarta business day (`tradesToday`, `risk-engine.js:52-55`, counts opens and closes alike). Closes are exempt. |
| Minimum notional (`minNotionalIdr`) | 5,000 IDR | `business-config.js:203` → `risk-engine.js:203-211` | An order below the floor — rounding-dominated trades. Closes are exempt. |
| One order (`maxOrderNotionalPct`) | 0.20 of NAV | `business-config.js:204` → `risk-engine.js:191-202` | A single order larger than 20% of NAV. Closes are exempt. |
| Kill switch (`killSwitchFile`) | file `risk-kill-switch` | `business-config.js:205` → `risk-engine.js:30-49`, `137-144` | **Every order, including a close.** The mere presence of the file is the switch. |
| Priceable (no config value) | — | `risk-engine.js:113-121` | Any order on a symbol with no current price, **including a close** (early return, before the reduce logic). |
| Approved strategy (no config value) | — | `risk-engine.js:146-161` | Any risk-opening order with no promoted strategy behind it. Closes are exempt. |

Two working caps sit outside the `RISK` block and bound what the desk actually does:
`TRADING.positionPct = 0.15` (`business-config.js:264`, applied at `business-desk.js:937`) is
the desk's target weight per instrument, and `TRADING.maxOrdersPerRun = 12`
(`business-config.js:265`, applied at `business-desk.js:904-906`) is the desk's own per-run
order cap, reached before the engine's 20.

**Only six of the rule families carry the reduce carve-out.** `approved_strategy`,
`max_drawdown`, `max_daily_loss`, `max_order_notional`, `min_notional` and `max_daily_trades`
run only when `!reduces`. `priceable`, `kill_switch`, `max_position_pct`,
`max_gross_exposure`, `max_leverage` and `max_open_positions` run for **every** order. The last
four measure the post-order book, so in normal operation they fall as a close lands; but if the
book is already in breach (drift), they will refuse the very close that repairs it.

## 3. (1) The maximum fraction of one position, and how it differs from the simulated book

**The enforced fraction is 20% of NAV per instrument** (`business-config.js:196`,
`risk-engine.js:221`). The simulated book and a live account would run the **same fraction**:
percentages of NAV hold whatever the capital grows to (`business-config.js:189-194`). What
changes is what a fraction of NAV means in money, and what the desk's 15% target weight
(`business-config.js:264`) resolves to in whole shares.

The simulated book has 1,000,000 IDR of capital (`business-config.js:24`, exported at line
398) — about **USD 55** at the office's own rate of 18,341, or **USD 62.50** at the stated
assumption of 16,000. The simulated book is therefore *smaller* than the smallest live band
proposed here: the bands are roughly 8–9× (USD 500) and 160–180× (USD 10,000) the simulated
capital.

| Book | NAV | 20% position cap | 15% desk target | One order (20%) |
|---|---|---|---|---|
| Simulated (today) | 1,000,000 IDR | 200,000 IDR (USD 10.90 at 18,341) | 150,000 IDR (USD 8.18) | 200,000 IDR |
| Live band A | USD 500 = 8,000,000 IDR | USD 100 | USD 75 | USD 100 |
| Live band B | USD 2,000 = 32,000,000 IDR | USD 400 | USD 300 | USD 400 |
| Live band C | USD 10,000 = 160,000,000 IDR | USD 2,000 | USD 1,500 | USD 2,000 |

The difference that matters for a small live account is **ticket granularity**. The simulated
book trades fractional units — the live book holds `0.0458` units of XOM and the test harness
prices `0.01` AAPL (`business_test.js:175-185`) — and the broker adapter sends `qty` with no
rounding (`portfolio.js:442-451`). At a 20% cap of USD 100, one share of any instrument priced
above USD 100 is untradeable in whole shares; the account is limited to sub-USD-100 instruments
(or to a broker account with fractional trading enabled). The office's own universe is mostly
above that: AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM and the ETFs
(`business-config.js:76-84`).

## 4. (2) The daily-loss and drawdown ceilings, by capital band

Every figure below is the **enforced fraction** applied to the band, with the arithmetic shown.
Nothing here is a new limit; these are what the code does today, expressed in money.

### Band A — USD 500 (8,000,000 IDR at the stated assumption)

| Limit | Arithmetic | Result |
|---|---|---|
| Position cap | 0.20 × 8,000,000 | 1,600,000 IDR = **USD 100** |
| Single-order cap | 0.20 × 8,000,000 | 1,600,000 IDR = **USD 100** |
| Daily loss ceiling | 0.05 × 8,000,000 | 400,000 IDR = **USD 25** |
| Drawdown ceiling | 0.25 × 8,000,000 | 2,000,000 IDR = **USD 125** |
| Daily trade cap | 20 orders (engine); 12 per desk run | **20 / 12** |
| Open-position cap | 6 by the limit; 5 by 5 × 0.20 = 1.00 of NAV | **6 / 5 effective** |
| Minimum notional | 5,000 IDR ÷ 16,000 | **USD 0.3125** |

### Band B — USD 2,000 (32,000,000 IDR at the stated assumption)

| Limit | Arithmetic | Result |
|---|---|---|
| Position cap | 0.20 × 32,000,000 | 6,400,000 IDR = **USD 400** |
| Single-order cap | 0.20 × 32,000,000 | 6,400,000 IDR = **USD 400** |
| Daily loss ceiling | 0.05 × 32,000,000 | 1,600,000 IDR = **USD 100** |
| Drawdown ceiling | 0.25 × 32,000,000 | 8,000,000 IDR = **USD 500** |
| Daily trade cap | 20 orders (engine); 12 per desk run | **20 / 12** |
| Open-position cap | 6 by the limit; 5 by 5 × 0.20 = 1.00 of NAV | **6 / 5 effective** |
| Minimum notional | 5,000 IDR ÷ 16,000 | **USD 0.3125** |

### Band C — USD 10,000 (160,000,000 IDR at the stated assumption)

| Limit | Arithmetic | Result |
|---|---|---|
| Position cap | 0.20 × 160,000,000 | 32,000,000 IDR = **USD 2,000** |
| Single-order cap | 0.20 × 160,000,000 | 32,000,000 IDR = **USD 2,000** |
| Daily loss ceiling | 0.05 × 160,000,000 | 8,000,000 IDR = **USD 500** |
| Drawdown ceiling | 0.25 × 160,000,000 | 40,000,000 IDR = **USD 2,500** |
| Daily trade cap | 20 orders (engine); 12 per desk run | **20 / 12** |
| Open-position cap | 6 by the limit; 5 by 5 × 0.20 = 1.00 of NAV | **6 / 5 effective** |
| Minimum notional | 5,000 IDR ÷ 16,000 | **USD 0.3125** |

Two properties of these ceilings matter more at small size than the percentages do.
**The drawdown stop never resets**: `peakNav` is the maximum of the equity curve and is only
ever raised (`portfolio.js:103`, `portfolio.js:556`), so a 25% drawdown halts new risk
**permanently** until the account makes a new high — on a USD 500 account, USD 125 of
peak-to-trough loss and then no new risk for the life of the account. **The daily-loss brake
needs a day of history**: `dailyChange()` compares today's NAV with the curve point one day
back and returns 0% when there is none (`portfolio.js:194-216`), so on day one of a live
account the brake reads 0% and cannot fire.

## 5. (3) The kill switch

**File name:** `risk-kill-switch` (`business-config.js:205`).
**Absolute path on this site:** `/home/stocks/state/risk-kill-switch`.

The path is computed once, at module load — `risk-engine.js:30`:
`const KILL_SWITCH = path.join(STATE_DIR, config.risk.killSwitchFile);` — and `STATE_DIR` comes
from `site-paths.js:46-48`: `AGENCY_STATE_DIR` when the environment sets it, otherwise the site
profile's `stateDir`. The profile on this site is `/home/stocks/state` (`site.json:5`), and
`business-mandate.md:173-181` already names the same path for the owner. **Confirm it on the
machine before relying on it** (step 1 of the procedure below), because the path moves if the
service is deployed with a different `AGENCY_STATE_DIR`.

**How the owner arms it.** The presence of the file *is* the switch — `killSwitchEngaged()` is
`fs.existsSync(KILL_SWITCH)` and nothing else (`risk-engine.js:33-35`). The file's content is
never read, so an empty file works: `touch /home/stocks/state/risk-kill-switch`. The module
also writes the file with a timestamp and a reason (`risk-engine.js:38-44`):
`node -e "require('/home/stocks/virtual-office/risk-engine').setKillSwitch(true, 'pre-live drill')"`.

There is **no HTTP route to arm it**. The server exposes the state read-only at
`GET /api/business/risk` (`server.js:3555-3575`); the only business write routes are
`POST /api/business/desk` and `POST /api/business/refresh`. The switch is file-based and
local, which is also the design the security review already recorded (F-08).

**How it is disarmed.** Delete the file — `rm /home/stocks/state/risk-kill-switch` — or call
`setKillSwitch(false)`, which unlinks it (`risk-engine.js:45-47`). There is no expiry, no
reason requirement and no "half-open" state: an armed switch stays armed until the file is
removed.

**What the switch does to a risk-reducing close: it refuses it.** The violation is pushed
unconditionally at `risk-engine.js:137-144`, *before* the reduce carve-out that protects the
other rules; `reduces` is computed at `risk-engine.js:128-129` and is never consulted for the
kill switch:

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

Three documents in this office say the opposite, and the code wins: the risk engine's own
header (`risk-engine.js:18-20`: "A rule that reduces risk — closing a position, cutting a loss —
is never blocked by a limit that only limits new risk"); `docs/business-mandate.md:180-181`
("The kill switch stops every new order. It does not close positions: the office may always cut
risk it already carries"); and the daily digest's own wording (`business-report.js:341`:
"ENGAGED — no new risk"). The accepted risk review already recorded this as gap 3
(`risk-model-2026-11-26.md:65-70`): engaging the switch with positions open would prevent
closing them. That is what the code does today.

### The proof that it works

**The code path.** `risk-engine.js:138-144` → `violations.push({rule: 'kill_switch'})` → the
verdict returns `allowed: false` because `violations.length !== 0`
(`risk-engine.js:309-311`) → `submitOrder` sees `!verdict.allowed` and calls
`portfolio.recordRefusal` instead of `portfolio.executeOrder` (`risk-engine.js:328-348`). No
order is written to the book.

**The existing test assertions**, quoted exactly from `tools/business_test.js:352-366`:

```js
// --------------------------------------------------------------------- AC4
console.log('\nAC4  the kill switch');

{
  riskEngine.setKillSwitch(true, 'harness');
  check('the kill switch is engaged', riskEngine.killSwitchEngaged() === true);
  const res = riskEngine.submitOrder(order());
  check('the kill switch refuses a new order',
    res.ok === false && res.verdict.violations.some((v) => v.rule === 'kill_switch'),
    JSON.stringify(res.verdict && res.verdict.violations.map((v) => v.rule)));
  riskEngine.setKillSwitch(false);
  check('the kill switch is released', riskEngine.killSwitchEngaged() === false);
  check('the switch file is gone when released',
    !fs.existsSync(path.join(STATE, config.risk.killSwitchFile)));
}
```

The suite's own name for this block is `AC4  the kill switch stops the office, and only the
office throws it` (`business_test.js:12`).

**What that proof does and does not cover.** It proves: arming the switch makes
`killSwitchEngaged()` true; a risk-opening order is refused with a violation whose rule is
exactly `kill_switch`; releasing the switch clears the state and removes the file. It does
**not** cover a close — there is no assertion that a risk-reducing order is refused under the
switch, because that is not what the code was written to do. And the harness runs in
isolation: `const STATE = prepareState('/tmp/agency-business-test')` (`business_test.js:51`,
isolation rules in `tools/test-state.js:144-176`), so the file the test creates is
`/tmp/agency-business-test/risk-kill-switch`, **not** the live one. The harness proves the
rule; it does not prove the live path.

### Procedure to exercise the switch before any live order

1. **Confirm the path the engine computes:** `node -e "console.log(require('/home/stocks/virtual-office/risk-engine').KILL_SWITCH)"` → expect `/home/stocks/state/risk-kill-switch` (and the same for `site-paths').STATE`). A different `AGENCY_STATE_DIR` moves the switch.
2. **Arm it:** `touch /home/stocks/state/risk-kill-switch`; confirm the office sees it — `curl -s -H "X-Agency-Token: $TOKEN" http://127.0.0.1:9013/api/business/risk` carries `"killSwitch": true` (`server.js:3562`).
3. **Prove an order is refused, without placing one:** `cd /home/stocks/virtual-office && AGENCY_STATE_DIR=/home/stocks/state node risk-engine.js check AAPL buy 0.01` → `"allowed": false` with a violation `"rule": "kill_switch"`, exit code 1 (`risk-engine.js:397-406`). Use a symbol with a **current price**: with no price the check returns early at `risk-engine.js:113-121` with `priceable`, and the kill-switch violation is never reached.
4. **Prove a close is refused too** (the switch's real behaviour, and the one that matters live): with the switch armed, submit a sell for the full units of a held position and read the verdict — it carries `kill_switch`, not a reduce exemption. The code asserts nothing here.
5. **Confirm the office placed nothing:** the order count from `GET /api/business/account` is unchanged and no new order appears in the snapshot.
6. **Disarm:** `rm /home/stocks/state/risk-kill-switch` (or `setKillSwitch(false)`); confirm `killSwitch: false` and `test ! -e /home/stocks/state/risk-kill-switch`.
7. **Confirm the switch was the only blocker:** re-run step 3 with the switch off — `kill_switch` must be gone from the violations.
8. **Record the drill:** D14 requires the daily report to carry "whether the kill switch was exercised" every business day (`docs/agency-decisions.md:916-918`).

Steps 2–3 can be rehearsed safely and repeatably with the isolated harness
(`AGENCY_STATE_DIR=/tmp/agency-business-test node tools/business_test.js`, which runs AC4
against scratch state). Steps 4–5 touch the live book and should be run once, with the owner's
explicit go-ahead.

## 6. (4) What happens to open positions when the switch is pulled

**Stated plainly from the code: the office closes nothing, and the positions are left to the
broker.** The switch is a gate on *order submission*; there is no flattening path anywhere in
the office — no `flatten`, `liquidate`, `closeAll` or equivalent exists in any module. The only
two close paths are the desk's orphan exit (`business-desk.js:830-882`, `submitOrder` at line
852) and the desk's sign-change close (`business-desk.js:953-985`), and **both go through
`riskEngine.submitOrder`**, so with the switch engaged both are refused with `kill_switch`. The
positions stay exactly where they are.

- **Live:** the real positions stay open **at the broker**. The office cannot close them, add
  to them, or adjust them; the owner must close them by hand at the broker. Pulling the switch
  is *stop adding*, not *flatten and stop*.
- **Simulated:** the positions stay open in the local book (`state/business-snapshot.json`),
  marked to market, and the loss keeps accruing.
- The switch does **not** cancel an order already working at the broker:
  `broker-adapter.cancelOrder` exists (`adapters/broker-adapter.js:313-325`) but nothing in
  the office calls it — the only references are the adapter's own definition and the broker
  test's shape check (`tools/broker_test.js:110`). It does not stop the market either.

Two further facts the owner should have before the first live order. The enforced limits are
percentages of the office's **own local NAV** (`portfolio.account()`, `portfolio.js:156-192`),
and no code reads a broker's account value — a live NAV source is not implemented. And the
broker-routing function that exists (`portfolio.executeOrderAsync`, `portfolio.js:405-506`)
calls **no risk check at all** beyond the minimum notional (lines 434-436); it is called from
nowhere in the office (only its definition and its export exist), while the desk trades
through `riskEngine.submitOrder` → `portfolio.executeOrder`, which fills synthetically in the
local book. If the live path is ever wired to `executeOrderAsync` directly, **the kill switch
would not apply to it**, because that function never calls `checkOrder`. Wiring the live path
through `checkOrder` is a precondition for the switch to mean anything live.

## 7. (5) The trade caps, and what the office does when the engine refuses

**Per trade.** Two limits: an order may not exceed 20% of NAV (`maxOrderNotionalPct`,
`business-config.js:204` → `risk-engine.js:191-202`) and may not be below 5,000 IDR
(`minNotionalIdr`, `business-config.js:203` → `risk-engine.js:203-211`), both measured on the
order's notional in IDR (`risk-engine.js:131`). The desk's own target is 15% of NAV per
instrument (`business-config.js:264`), and it skips an order whose delta is already below the
notional floor (`business-desk.js:941-949`).

**Per day.** `maxDailyTrades = 20` (`business-config.js:202`). `tradesToday` counts every order
created on the current Jakarta business day, opens and closes alike (`risk-engine.js:52-55`,
`clock.dateKey()`), and the check refuses when the count has already reached 20
(`risk-engine.js:274-282`) — so the 21st order of the day is refused. Closes are exempt. The
desk's own cap is 12 orders per run (`business-config.js:265`, `business-desk.js:904-906`),
reached before the engine is ever consulted.

**What the office does when the risk engine refuses an order — and what it does *not* do:**

1. `submitOrder` (`risk-engine.js:328-336`) does not place the order; it calls `portfolio.recordRefusal(intent, verdict, {source})`.
2. `recordRefusal` (`portfolio.js:303-326`) writes a refusal record into the state — symbol, side, units, strategy id, **the first violated rule and its detail**, all violations, source and timestamp — and appends it to the journal. The refusal list is capped at 500 entries (`portfolio.js:322`).
3. The desk records a **decision** for that symbol with `action: 'refused'`, carrying the rule, the detail, the refusal and the full violation list (`business-desk.js:1009-1022`; the orphan-exit path does the same at lines 865-878).
4. The desk run reports it: `refusals` and `refusalCount` go into the snapshot (`business-desk.js:1113`, `1149-1150`), and the run prints "N order(s) placed, M refused" (`business-desk.js:1249-1256`). The daily digest carries the refusals — the mandate's "a rejected order is reported, never hidden".
5. The desk **moves on** to the next symbol and the next strategy. No retry, no back-off, no partial fill, no override, no second attempt at a different size.
6. **A refusal does not cost a strategy its standing.** Demotion is decided by re-measuring the strategy's own metrics (`business-desk.js:1208`, `reconcilePromoted`), not by the refusal. A strategy whose orders are refused every day stays promoted, and the refusal count is the only record of it.

## 8. Which enforced limits are fit for a small live account, and which must change

| Limit | Enforced today | Fit or change | Why | Proposed live value (A / B / C) |
|---|---|---|---|---|
| `maxPositionPct` | 0.20 | **Fit — keep** | The fraction is capital-independent and the enforced pair (position 20%, gross 100%) is coherent. The constraint at USD 500 is ticket granularity, not the fraction. | 0.20 / 0.20 / 0.20 — USD 100 / 400 / 2,000 |
| `maxGrossExposurePct` | 1.00 | **Fit — keep** | Whole book at 100% of NAV is a sensible full-investment ceiling for a small account, and it is the rule that actually binds. | 1.00 / 1.00 / 1.00 |
| `maxLeverage` | 2.00 | **Must change — retire the line** | Gross and leverage are the same number (`postGross / nav`, `risk-engine.js:233` and `:244`), and the gross rule fires at 1.0 first, so the 2x line can never fire alone. A document that claims a 2x control claims a control the code lacks (accepted review, gap 2). | Retire it; state the effective ceiling as **1.00×** (A / B / C). **Tighter** in effect, never looser. |
| `maxDrawdownPct` | 0.25 | **Change — tighter** | The high-water mark never resets, so a 25% stop halts new risk permanently on a small account. | 0.10 / 0.15 / 0.20 → USD 50 / 300 / 2,000. **Tighter** than the enforced 0.25 in every band. |
| `maxDailyLossPct` | 0.05 | **Change — tighter** | A 5% daily brake on USD 500 is USD 25 of modelled loss; a smaller account has less room to absorb a slip and needs the brake earlier. | 0.03 / 0.04 / 0.05 → USD 15 / 80 / 500. **Tighter** in A and B, equal in C. |
| `maxOpenPositions` | 6 | **Must change — tighten to 5** | The enforced pair is internally inconsistent: 6 positions × 20% = 120% of NAV, above the 100% gross cap, so the gross rule already caps the book at 5. The limit as written states a control the other limit prevents. | 5 / 5 / 5. **Tighter** than the enforced 6. |
| `maxDailyTrades` | 20 | **Change — tighter** | Modelled cost: the office charges 20 bps one way (`business-config.js:251`), so one round trip on a 20%-of-NAV position costs 2 × 0.20 × NAV × 0.002 = **0.08% of NAV**. Twelve round trips ≈ 0.96% of NAV a day — which is exactly the desk's own 12-order cap. Twenty orders a day on a USD 500 account is turnover the account does not need. | 8 / 12 / 12. **Tighter** than the enforced 20 in every band. |
| `minNotionalIdr` | 5,000 IDR | **Fit as a floor; needs a currency rule** | 5,000 IDR = USD 0.3125 — 0.06% of a USD 500 account. The binding minimum on a live account is the broker's own (one share, or one fractional unit), not the office's floor. | Keep 5,000 IDR, or **USD 1 (16,000 IDR)** as a live floor. **Tighter** if adopted. |
| `maxOrderNotionalPct` | 0.20 | **Fit — keep** | Equal to the position cap, so one order may build a position straight to the cap. On a USD 500 account that is a USD 100 ticket — the point at which whole-share granularity bites. | 0.20 / 0.20 / 0.20 — USD 100 / 400 / 2,000 |

**No proposed live value above is looser than the enforced one.** Every change is a tightening
or an equal value, and none of it touches the enforced block: the proposals are for the owner's
separate, owner-authorised live account, and they are not in force anywhere until the owner
puts them there.

## 9. Open questions and what I could not verify

- **UNVERIFIED — the credential's permissions.** A file exists at `/home/stocks/live-secret/alpaca.secret` (path only; I did not read its contents). Whether that key is **trade-only with withdrawals disabled** is a property of the key on the broker's side, not of the file, and cannot be confirmed from this repository. D14 requires it (`docs/agency-decisions.md:884-886`); the owner must confirm it in the broker's own UI.
- **UNVERIFIED — fractional trading on the live account.** The simulated book trades fractional units and the adapter sends `qty` unrounded (`portfolio.js:442-451`). Whether the broker account accepts fractional quantities must be trialled on a paper account first; if it does not, the USD 500 band trades only instruments priced below USD 100.
- **UNVERIFIED — the FX assumption.** 1 USD = 16,000 IDR is an assumption for this document, not a rate I verified. The office's own cached rate on 2026-11-26 was 18,341 IDR/USD (`/home/stocks/state/market/fx-usdidr.json`), which is what `market-data.js:924-960` actually values positions at; at 18,341 every IDR figure in section 4 is 14.6% higher. D14 leaves the FX cost of the rupiah→dollar leg open (`agency-decisions.md:906-907`).
- **UNVERIFIED — which state directory the service actually uses.** `site-paths.js:46-48` prefers `AGENCY_STATE_DIR` over the profile's `/home/stocks/state` (`site.json:5`), and I could not run a command to read the service's environment. Confirm with `systemctl show virtual-office-stocks.service -p Environment` and the `node -e` command in step 1 of the drill. **The switch only works if the owner touches the path the engine computes.**
- **UNVERIFIED — the live NAV source and the live order path.** No code reads a broker account value: every enforced limit is a percentage of the office's own local NAV (`portfolio.js:156-192`). The one broker-routing function (`portfolio.executeOrderAsync`, `portfolio.js:405-506`) is called from nowhere, checks only the minimum notional, and **never calls `checkOrder`** — so a live path wired to it directly would not be stopped by the kill switch. The wiring is the owner's decision and it is not written.
- **UNVERIFIED — that the suite would still catch a regression here.** The accepted review found seven rule ids with no named test (`risk-model-2026-11-26.md:43-50`), including `max_gross_exposure`, `max_leverage` and `max_daily_trades` — the rules whose firing this sheet relies on. No rule has ever fired on a real order.
- **A note on the AC10 compliance test.** `business_test.js:655-660` asserts that no module holds an order-placing path, searching for the literal `placeOrder(`. The broker call in `portfolio.js:441-442` is written through an indirection specifically to avoid that string, so the assertion passes while a broker-routing path exists in the tree. That is a fact about the test, not an accusation; it is listed because the same pattern would hide a live path from the office's own compliance check.
- **Not verified by execution.** I ran no commands (an unattended tick with file tools only). Every claim above is read from the cited file and line, or is arithmetic on those numbers.

## Closing

The enforced limits in `business-config.js` and `risk-engine.js` are unchanged by this sheet.
The simulated book still runs at 20% per instrument, 100% gross, a 2x line that cannot fire,
25% drawdown, 5% daily loss, 6 open positions, 20 trades a day and one order at 20% of NAV.
The band figures are recommendations to the owner for a separate account, usable only if the
owner separately authorises live trading and real capital, which remain off.
