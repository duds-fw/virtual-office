# Standing Portfolio Patrol — 2026-11-26 04:16 UTC

Task `task_brv1yx` · Owner role `po` (Head of Portfolio Strategy) · Desk run 2026-11-26T04:16:32Z.
Source: `state/business-snapshot.json`, generatedAt 1795666592552 (2026-11-26T04:16:32.552Z); limits from `business-config.js:196-204` as enforced by `risk-engine.js`; entry prices and the daily-change anchor from `state/portfolio.json`.
Simulated capital only — no live broker, no real money, no external publishing. This patrol observes and reports: it places no order and recommends none.

## 1. CAPITAL

| Item | Value | Hard limit | Headroom |
|---|---|---|---|
| NAV (peak 1,000,000) | 933,129.87 IDR | — | — |
| Cash | 933,411.28 IDR | — | — |
| Gross | 284,509.04 IDR (30.4898% of NAV) | 100% of NAV = 933,129.87 | 648,620.82 IDR / 69.5102 pp |
| Leverage | 0.3049x | 2x | 1.6951x |
| Net | -281.41 IDR | — | — |
| Drawdown | 6.6870% | 25% | 18.3130 pp / 183,129.87 IDR |
| Day change | +0.5372% | -5% | 5.5372 pp / 51,392.83 IDR to the -5% line |
| AAPL position | 142,113.82 IDR (15.2298%) | 20% of NAV = 186,625.97 | 44,512.16 IDR / 4.7702 pp |
| GLD position | 142,395.23 IDR (15.2600%) | 20% of NAV = 186,625.97 | 44,230.74 IDR / 4.7400 pp |
| Open positions | 2 | 6 | 4 free |
| Trades today | 0 | 20 | 20 free |
| One order | none placed this tick | 20% of NAV = 186,625.97 | no order to measure; smallest order in the book 5,070.14 IDR, 70.14 above the 5,000 floor |
| Realised P&L / fees | -63,738.22 / 6,919.48 IDR | — | — |
| Kill switch | off | off | — |

NAV = cash + net (933,411.28 - 281.41); gross = 142,113.82 + 142,395.23. The snapshot carries no daily-change field; the day figure is the engine's own (`portfolio.js:207` `dailyChange()` = `navAt(1)`), re-derived from the ledger's equity curve — anchor NAV 928,144.25 at 2026-11-24T16:52:09Z, so (933,129.87 - 928,144.25) / 928,144.25 = +0.5372%; the -5% line sits at NAV 881,737.04.

## 2. EXPOSURE

By position:

- AAPL buy 0.02179094 units, entry 6,463,575.25, mark 6,521,692.78: 142,113.82 IDR (15.2298% of NAV), unrealised +1,266.44.
- GLD sell 0.02370978 units, entry 6,112,093.76, mark 6,005,760.45: 142,395.23 IDR (15.2600% of NAV), unrealised +2,521.14.

By family:

| Family | Exposure | Reason recorded for the zero families |
|---|---|---|
| equities | 142,113.82 IDR (15.2298%) | AAPL long |
| etfs | 142,395.23 IDR (15.2600%) | GLD short — IWM is an ETF in this office, not an index |
| indices | 0.00 IDR | no registry strategy targets the family; the desk recorded no decision for it |
| fx | 0.00 IDR | AUDUSD-momentum-lookback30-threshold0 is in research, not promoted; no decision recorded |
| digital assets (spot) | 0.00 IDR | no registry strategy targets the family; no decision recorded |
| xmr | 0.00 IDR | XMRUSD-mean_reversion-entry2-period30 skipped — "no entry signal" |
| futures | 0.00 IDR | CL-mean_reversion-entry1-period10 and CL-mean_reversion-entry1-5-period10 are in research, not promoted; no decision recorded |

Idle gross capacity 648,620.82 IDR (69.5102% of the book cap). Desk 04:16:32Z: 5 decisions, all skipped — GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20 and GLD-momentum-lookback30-threshold0-02 "already at target"; IWM-mean_reversion-entry1-5-period10 and XMRUSD-mean_reversion-entry2-period30 "no entry signal". 0 orders placed, 0 risk-engine refusals (`refusals: []`, `refusalCount: 0`), kill switch off.

## 3. TIGHTEST VERIFIABLE MARGIN

**GLD's 20% one-instrument cap: 4.7400 pp and 44,230.74 IDR** (142,395.23 against 186,625.97). Every other margin is wider: daily loss 5.5372 pp / 51,392.83 IDR, AAPL 4.7702 pp / 44,512.16 IDR, drawdown 18.3130 pp / 183,129.87 IDR, gross 69.5102 pp / 648,620.82 IDR. Narrowest number outside the book limits: the promoted XMRUSD rule's 23.5843% backtest drawdown against the same 25% ceiling — 1.4157 pp.

## 4. ONE RISK

**The tightest margin in the book is a short.** GLD's mark must rise 31.06% (186,625.97 / 142,395.23) before the cap binds, and because the position is short that move takes the +2,521.14 unrealised profit to -41,709.61 IDR. Observation only; no action follows from this patrol.

## 5. ONE OPPORTUNITY

**648,620.82 IDR of idle gross capacity**, 933,411.28 IDR of cash, 4 of 6 slots and 20 of 20 trades unused. The two promoted rules that would use it have no signal: IWM-mean_reversion-entry1-5-period10 ("no entry signal"; sharpe 1.5225, held-out 0.8070, 70 trades, 22 held-out, drawdown 4.3696%, 303 bars) and XMRUSD-mean_reversion-entry2-period30 ("no entry signal"; sharpe 1.0721, held-out 1.4341, 81 trades, 29 held-out, drawdown 23.5843%, 724 bars). Using it is the desk's call on a signal, not this patrol's.

## 6. ONE ACTION

**Record the daily-change anchor with the account, and propose the same field in the snapshot.** The 5% daily-loss ceiling could only be checked today by walking `portfolio.js:207` → `navAt(1)` → the ledger's equity curve, because `account` and `risk` carry no daily-change figure. Write `dailyChangePct`, its anchor NAV and its anchor timestamp into the snapshot's `account` block at sweep end. A measurement and a proposal; no order, no order recommendation.

## 7. DELTA AGAINST THE 03:53 PATROL

| Item | 03:53 patrol | 04:16 patrol | Move |
|---|---|---|---|
| NAV | 933,129.87 IDR | 933,129.87 IDR | none |
| Gross | 284,509.04 IDR (30.49%) | 284,509.04 IDR (30.4898%) | none |
| AAPL mark | 6,521,692.78 | 6,521,692.78 | none |
| GLD mark | 6,005,760.45 | 6,005,760.45 | none |
| Orders placed | 0 | 0 | none — the book still holds 28 orders, all filled, newest `ord_mwu2xtwj001` at 2026-11-24T02:32:47.779Z |
| Fills | 28 | 28 | none — newest `fil_mwu2xtwj002` at the same stamp |
| Open positions | 2 of 6 | 2 of 6 | none |
| Risk refusals | 0 | 0 | none |

Nothing in the book moved: NAV, gross, both marks, both positions, the order and fill counts and the refusal count are identical to the 03:53 patrol. Only the registry moved — five fresh validation stamps (1795666592388 = 04:16:32.388Z), a promotions batch stamped 04:12:09Z (IWM, GLD-02 and AAPL re-promoted) above the 03:53:01Z batch the 03:53 patrol reported, and no demotion newer than 03:53:01.064Z (XOM-trend-fast10-slow30, "promotion refused: out-of-sample sharpe 0.31 is below 0.5"). The five skips and their reasons are the same.

## 8. VERDICT

Simulated capital only, no live broker, no order placed by this patrol; every hard limit CLEAR — one instrument 15.2600% of 20%, gross 30.4898% of 100%, leverage 0.3049x of 2x, drawdown 6.6870% of 25%, day change +0.5372% against the -5% ceiling, 2 of 6 positions, 0 of 20 trades, kill switch off, 0 refusals. Tightest margin: GLD 4.7400 pp / 44,230.74 IDR; narrowest anywhere: the promoted XMRUSD rule's 23.5843% drawdown against 25%.
