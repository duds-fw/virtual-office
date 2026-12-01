# The Virtual Stockbroker Company — mandate and runbook

**Status:** in force. **Owner:** the office's owner. **Capital:** 1,000,000 IDR, simulated.

This is the document that says what the business is, how it runs itself, and what the owner
gets. The code that enforces it is `business-config.js` (the parameters), `risk-engine.js`
(the hard limits), `business-desk.js` (the trading day) and `business-schedule.js` (the
clocks). Where this document and the code disagree, the code wins and this document is a
defect.

---

## 1. What the company is

An autonomous research and **simulated** trading business. It runs on the office's own
board, under the office's own roles, gates and budget, without being asked.

It is **not** a licensed broker, investment adviser or fund manager, and it does not
present itself as one. It trades simulated capital only. Live trading, real capital and
real-money credentials are out of reach by construction: `business-config.js` carries
`boundaries.liveTrading = false`, and the one broker adapter the office holds cannot
read its credential or place an order unless the caller presents an authorized broker
mode. The `business_test.js` harness checks both claims on every run: it walks the
office's module directories, so an order-placing path cannot hide one level down, it
proves the adapter refuses an unauthorized read, and it proves that no harness in the
office opens the broker credential.

## 2. The capital

| | |
| --- | --- |
| Simulated capital | 1,000,000 IDR |
| Base currency | IDR |
| A share of the book | fractional — 1,000,000 IDR is roughly USD 55 at the office's rate, so no instrument is bought in whole units |
| Costs charged on every trade | 20 bps one way (10 commission + 5 spread + 5 slippage), so a round trip pays 40 bps |

The capital is a single constant in `business-config.js` (`CAPITAL_IDR`). Every consumer —
the backtester, the portfolio, the risk engine, the digest — reads it from there, so the
capital the owner is told about is the capital the office trades.

## 3. The markets

Four families are in scope from the start: **US equities, ETFs and equity indices**
(Nasdaq public feed), **FX** (Frankfurter/ECB reference), **crypto spot** (Binance), and
**crypto perpetuals** (Binance futures). Traditional futures — crude, metals, index futures
— have no keyless feed this host can reach; the adapter is written and wired but stays
switched off, and the office reports that as an open gap every day rather than substituting
a proxy for the real contract. See `docs/data-providers.md`.

## 4. The limits

The limits live in `business-config.js` and are enforced by `risk-engine.js` before any
order. No agent can raise one, and no report may claim a limit is looser than it is.

| Limit | Value |
| --- | --- |
| One instrument | 20% of NAV |
| One order | 20% of NAV |
| Whole book | 100% of NAV at market value |
| Leverage | 2x — capital committed at risk over NAV |
| Drawdown | 25% peak-to-trough stops new risk |
| A day | may not lose 5% of NAV |
| Open positions | 6 |
| Trades a day | 20 |
| Minimum order | 5,000 IDR |

The two book-level limits measure different things and both hold. The whole-book limit
measures what the positions are worth now; the leverage limit measures what the office
committed against them — what it paid for the units it still holds — over what it owns. A
position that has fallen is still capital at risk, so the leverage line is the one that
bites when the market has moved against the book.

A rule that reduces risk is never blocked by a limit that only limits new risk: the office
can always cut a position it holds. That includes the kill switch, the exposure limits, and
the price itself: a close the market cannot price is filled at the price the book already
carries for the position, and the order records that it was priced that way.

## 5. The daily loop

The office's day is driven by three clocks in `business-schedule.js`, all in the office's own
timezone (`Asia/Jakarta`):

| Clock | When | What it does |
| --- | --- | --- |
| desk | every tick | refreshes the market cache, imports the agents' decisions, re-measures and demotes what it promoted, promotes what has earned it, trades what is promoted, writes the snapshot |
| intake | 06:00 | books the day's standing work onto the board |
| digest | 07:00 | sends the owner's daily digest to the owner channel |
| weekly | Monday 09:00 | writes the weekly report and sends its summary |

The desk runs before the intake, so every agent starts with fresh data and an up-to-date
book. It is idempotent: it trades the *difference* between the target and the position it
already holds, so a tick that finds the book at target places no order.

### The trading loop, and who owns each part

```
  research  ──►  thesis + proposal file  ──►  validation  ──►  verdict file
   (agent)                                      (agent)
                                                      │
                                                      ▼
                        promotion ──► desk trades ──► risk engine ──► order
                        (code)         (code)          (code)
```

- **Research** is an agent's judgement. It reads the measured shortlist, writes a thesis,
  and hands a proposal to the office as one JSON file.
- **Validation** is an independent agent's judgement. It reads the same evidence and writes
  a verdict. It may not validate a rule it wrote.
- **Promotion, sizing and execution are code.** A verdict of "pass" is necessary but never
  sufficient: `strategy.promote` re-measures the strategy and refuses anything that does
  not clear the criteria in `strategy.PROMOTION_CRITERIA` (Sharpe ≥ 1.0 in sample, ≥ 0.5
  out of sample, ≥ 30 trades, ≥ 10 out-of-sample trades, drawdown ≤ 25%). The desk then
  sizes every position from net asset value and submits it to the risk engine, which
  decides.
- **A standing is not a title.** The desk re-measures every promoted strategy on the cached
  series at the start of each cycle and demotes the ones that no longer clear the criteria
  (`strategy.demote`, recorded with its reason and time). A demotion takes the right to
  open risk away immediately; it never closes an open position by itself, and it is reported
  in the snapshot, in the desk's output and in the owner's digest — never applied quietly.

The reason promotion and execution are code is the same reason the limits are code: an
agent can argue for a trade, but it cannot make one happen.

## 6. What the agents read and write

An unattended delegation may not run a shell command — the approval it would wait for never
arrives, and the office interrupts the delegation and the work is lost. So the agents work
with files only, and every brief says so.

| File | Written by | Read by |
| --- | --- | --- |
| `state/business-market.json` | the desk | the scan and data-integrity agents |
| `state/business-candidates.json` | the desk | the research and validation agents |
| `state/business-snapshot.json` | the desk | the risk, position, reconciliation, compliance and brief agents |
| `state/strategies.json` | the desk | the risk engine, before every order |
| `docs/business-reports/*.md` | the agents | the owner, and the digest |
| `docs/business-reports/exchange/strategies/*.json` | the research agent | the desk (proposal) |
| `docs/business-reports/exchange/verdicts/*.json` | the validation and portfolio agents | the desk (verdict, retirement) |

The exchange is the only channel between judgement and money, and it is a file on disk that
can be audited after the fact.

## 7. What the owner gets

- **A daily digest** on the owner channel at 07:00, in Telegram's HTML dialect: the money
  first (NAV, cash, exposure, realised P&L, fees), then the risk (drawdown, gross, leverage,
  positions, trades today, kill switch), then what the desk traded or refused, then the
  owner's own brief, then the strategies, then the office's work, then the known gaps. The
  digest is only marked sent when the message was actually delivered; a failed send is
  retried on the next tick, because a silently dropped day is a silent day.
- **A weekly report** on Monday at 09:00, as a markdown file under
  `docs/business-reports/weekly-<date>.md`, and a summary on the channel.
- **Every report the agents wrote**, under `docs/business-reports/`.

## 8. The runbook

The office runs as `virtual-office-stocks.service` (port 9013).

| | |
| --- | --- |
| Code | `/home/stocks/virtual-office` |
| State | `/home/stocks/state` (credentials, board, market cache, business snapshots) |
| Owner credential | `/home/stocks/owner.secret` (0600) |
| Owner channel | `/home/stocks/state/client.json` (0600) |

```sh
# is it alive, and what did it do
systemctl status virtual-office-stocks.service
journalctl -u virtual-office-stocks.service -n 50

# the board, the digest, the desk
TOKEN="owner.$(cat /home/stocks/owner.secret)"
curl -s -H "X-Agency-Token: $TOKEN" http://127.0.0.1:9013/api/agency/state
curl -s -H "X-Agency-Token: $TOKEN" http://127.0.0.1:9013/api/business/digest
curl -s -H "X-Agency-Token: $TOKEN" http://127.0.0.1:9013/api/business/desk

# run the trading desk by hand (the office does this on its own clock)
cd /home/stocks/virtual-office && AGENCY_STATE_DIR=/home/stocks/state node business-desk.js run
cd /home/stocks/virtual-office && AGENCY_STATE_DIR=/home/stocks/state node business-desk.js sweep
```

The desk also runs from `POST /api/business/desk` (control scope) and from the office's own
clock. It needs no argument to refresh the market cache; the refresh is skipped when it ran
within the last six hours, because a daily bar does not change between sessions.

### The kill switch

```sh
touch /home/stocks/state/risk-kill-switch      # stop all new risk
rm /home/stocks/state/risk-kill-switch         # release it
```

The kill switch stops every new order. It does not close positions: the office may always
cut risk it already carries.

### Recoverability

The office's state is a directory. Restoring it is a copy:

```sh
systemctl stop virtual-office-stocks.service
cp -a /home/stocks/state-backup-<date>/. /home/stocks/state/
systemctl start virtual-office-stocks.service
```

`state/credentials.json` and `state/client.json` are the only irreplaceable files, and
both are outside version control. `state/market/` is a cache and can be refetched.
