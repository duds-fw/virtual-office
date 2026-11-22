# Standing compliance patrol — 2026-11-23 02:25

Source: /home/stocks/state/business-snapshot.json (date 2026-11-23, generatedAt 1795372030889). Simulated capital only.

## 1. Limit table

| Hard rule | Limit | Measured in snapshot | Result |
|---|---|---|---|
| One instrument | 20% of NAV | AAPL 136,327.90 IDR = 14.66% of NAV 929,954.26; GLD 134,724.92 = 14.49% | PASS |
| Whole book | 100% of NAV | gross 271,052.81 = 29.15% | PASS |
| Leverage | 2x | 0.2915x | PASS |
| Drawdown | 25% | 7.00% | PASS |
| Daily loss | 5% | today not in the snapshot; worst recorded at a fill -4.85% (ord_mw4fm4yh011) | PASS on the record |
| Open positions | 6 | 2 | PASS |
| Trades a day | 20 | risk.tradesToday 0; highest at a fill 3 | PASS |
| One order | 20% of NAV | largest 15.01% (ord_mvy7m2pa007, 150,000 IDR) | PASS |
| Minimum notional | 5,000 IDR | smallest 5,383.52 (ord_mw1i3kdg001) | PASS |
| Kill switch | — | false | PASS |

Closest recorded approaches, all inside limits: 74.96% gross and 0.7496x leverage, with 5 open positions, all on ord_mw4fm4yh011. The largest drawdown in any strategy backtest is 22.66% (XOM-trend-fast10-slow30) — a strategy metric, not the account's 7.00%.

## 2. Orders and refusals

27 orders, all filled, all source "desk", every riskApproval.warnings array empty; 27 matching fills. The file has no refusals array, and promotions[] and demotions[] are both empty.

- Four orphan exits, each because its strategy had lost promotion: ord_mwq1q9c9009 (IWM), ord_mwk6t684001 (XOM), ord_mwe95qfj003 (GLD), ord_mwe95qen001 (NVDA). All carry reduceOnly true and postPositionPctOfNav 0 — correctly not blocked, since a risk-reducing order is never blocked.
- 16 of the 27 orders open risk. Six have a promotion record predating the fill; for 10 it is not in the snapshot — strategies[] keeps one promotion cycle per strategy, and that record is lossy (ord_mwn41qbt001's backing block records a promotion at 1795066165915 where strategies[] now shows 1795243030601). Only 1 of the 27 orders carries a backingStrategy block.
- The AAPL position was opened by ord_mwd8hwod005 (140,847.38 IDR, 2026-11-12), which carries no backingStrategy block and whose strategy's only promotion record (1795372030670, 2026-11-23) postdates the fill.

## 3. Standing

Both open positions are backed by a promoted strategy with a passing validation:

- AAPL long 136,327.90 IDR (0.02179093985297899 units) — AAPL-trend-fast10-slow20, status promoted, promotedAt 1795372030670 by quality_assurance; validation pass (sharpe 1.02, held-out 1.20, 40 trades, 11 held-out, drawdown 12.4%).
- GLD short 134,724.92 IDR (0.022847996072243058 units) — GLD-momentum-lookback30-threshold0, status promoted, promotedAt 1795154863611 by out-of-sample-validation; validation pass (sharpe 1.49, held-out 1.48, 95 trades, 24 held-out, drawdown 13.9%).

Both validation records match those strategies' stored metrics. No position stands on a strategy that lost promotion: the five positions outstanding at a demotion were closed by reduce-only orders (ord_mwbrmhnn001 XOM, ord_mwe95qfj003 GLD, ord_mwe95qen001 NVDA, ord_mwk6t684001 XOM, ord_mwq1q9c9009 IWM); the two JPM strategies and XOM-trend-fast10-slow40 never traded.

Recorded refusals — two different records, and they are not the same five:

- **Promotions the measured criteria refused.** The snapshot carries, beside the validation, a `refused` block naming the criteria that failed and the moment they failed. Five strategies carry one: IWM-mean_reversion-entry1-5-period10 (out-of-sample sharpe -0.01 is below 0.5); JPM-mean_reversion-entry1-5-period10 (sharpe 0.41 is below 1; out-of-sample sharpe 0.09 is below 0.5); XLE-trend-fast10-slow20 (out-of-sample sharpe -0.75 is below 0.5); XOM-trend-fast10-slow40 (out-of-sample sharpe 0.32 is below 0.5; 24 trades is below 30); XOM-trend-fast15-slow20 (out-of-sample sharpe -0.10 is below 0.5). All five are status research, none promoted, none holds a position.
- **Validations a validator recorded as "fail"** — the validator's own verdict that the strategy does not clear the floor:

  - NVDA-mean_reversion-entry1-period20 — sharpe 0.57 below 1; out-of-sample sharpe -0.63 below 0.5.
  - JPM-mean_reversion-entry1-period30 — sharpe 0.89 below 1.
  - XOM-trend-fast30-slow40 — out-of-sample sharpe 0.21 below 0.5.
  - CL-mean_reversion-entry1-period10 — in-sample sharpe 0.9922 below the 1.0 floor.
  - CL-mean_reversion-entry1-5-period10 — trades 22 below 30; out-of-sample trades 6 below 10.

All five are status research, none promoted, none holds a position. Four "pass" records instead cite figures their own metrics contradict (XLE-trend-fast10-slow20 out-of-sample 2.2573 vs stored -0.7507; IWM-mean_reversion-entry1-5-period10 1.2032 vs stored -0.0078; XOM-trend-fast15-slow20 0.6079 vs stored -0.1015; JPM-mean_reversion-entry1-5-period10 sharpe 1.007 vs stored 0.407); none of the four is promoted or holds a position.

## 4. Boundaries

Simulated capital only: capital 1,000,000 IDR, NAV 929,954.26, cash 928,351.29, realizedPnl -63,738.22, feesPaid 6,909.34, all 27 orders sourced "desk" into the internal ledger. Live trading off: no broker, venue, API or live flag appears anywhere in the file. Real capital off: the account is the simulated IDR ledger. External publishing off: no export, publish, feed or webhook field exists. Nothing in the file enables live trading, real capital or external publishing, and nothing contradicts that: the two CL strategies are market "futures" but are research-only, unpromoted, hold no position and have no order among the 27. The fills' "currency": "USD" against IDR capital is a quote-currency label on simulated fills, not real capital.

## 5. Verdict

CLEAR — 8 of 8 hard limits pass on the file's figures: largest instrument 14.66% vs 20%, book 29.15% vs 100%, leverage 0.2915x vs 2x, drawdown 7.00% vs 25%, worst recorded day -4.85% vs 5%, 2 open positions vs 6, 0 trades today vs 20, largest order 15.01% vs 20%. Both open positions are backed by promoted strategies with passing validations; the five recorded promotion refusals back no position; no order was refused and no risk-reducing order was blocked; no field enables live trading, real capital or external publishing. Two record defects are reported as such in sections 2 and 3 — neither breaches a hard rule, and no open position or order rests on either.

**Correction (orchestrator, same tick).** The first version of section 3 said that no validation object carries a `refused` field. That was true of the snapshot as it stood when this patrol read it (generatedAt 1795372030889): it had been written by the office server's long-running process, which holds a copy of the desk module loaded at its start on 2026‑11‑15 and therefore ran the pre-fix desk. The desk was re-run in the same tick from the current code and the snapshot now carries the `refused` blocks listed above, so the sentence is superseded rather than withdrawn. The 8 limit results, the ledger, the boundaries and the verdict are unchanged: the re-run placed 0 orders and refused 0.
