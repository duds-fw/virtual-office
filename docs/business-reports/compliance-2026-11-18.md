# Compliance and policy check — business day 2026-11-18

## 1. Scope and verdict

- Business day reviewed: **2026-11-18** (`date` in `/home/stocks/state/business-snapshot.json`; `generatedAt` 1795021119903).
- Sources: the snapshot sections `orders`, `fills`, `decisions`, `promotions`, `demotions`, `risk`, `account`, `strategies`; the standing-rules file `docs/agency-decisions.md`; and `risk-engine.js` (read-only, limit values resolved through `config.risk` in `business-config.js` lines 185–193).
- **Verdict: PASS-WITH-GAPS.** Every limit the code enforces was respected on the recorded measurements, but the records cannot evidence the promotion rule for 5 risk-opening orders, two demotions carry no accountable actor, and the standing-rules file named for this office contains no risk-limit, promotion or separation-of-duties rules.

## 2. Orders placed

**23 orders, all `status: "filled"`; 23 fills, one per order.** Every order carries a `riskApproval` block (`checkedAt`, `warnings`, `measured`); `warnings` is `[]` on all 23 and no order records a violation or rejection. `% of NAV` is `measured.orderPctOfNav`, which the code records only on non-reducing orders (`risk-engine.js:159–161`); for reduce-only orders the measured `postPositionPctOfNav` is quoted instead.

| Order id | Sym | Side | Notional IDR | % of NAV | Strategy named in `reason` | Risk approval (checkedAt / warnings / rejection) |
|---|---|---|---|---|---|---|
| ord_mwlnh9en003 | IWM | buy | 140039.1280393664 | 0.15 | IWM-mean_reversion-entry1-5-period10 | 1794977871069 / [] / none |
| ord_mwk6t684001 | XOM | sell | 137832.87856844792 | 0 (post-position) | XOM-trend-fast30-slow40 (orphan exit) | 1794889407170 / [] / none |
| ord_mwg5m68m001 | XOM | buy | 140797.5210901511 | 0.15 | XOM-trend-fast30-slow40 | 1794645536276 / [] / none |
| ord_mwe95qfj003 | GLD | buy | 141400.97797793348 | 0 (post-position) | GLD-momentum-lookback30-threshold0 (orphan exit) | 1794530555407 / [] / none |
| ord_mwe95qen001 | NVDA | sell | 135009.23514668035 | 0 (post-position) | NVDA-mean_reversion-entry1-period20 (orphan exit) | 1794530555374 / [] / none |
| ord_mwd8hwod005 | AAPL | buy | 140847.37950795362 | 0.15004710648749103 | AAPL-trend-fast10-slow20 | 1794468977581 / [] / none |
| ord_mwd8hwme003 | AAPL | sell | 147394.27451052738 | 0 (post-position) | AAPL-trend-fast10-slow20 | 1794468977505 / [] / none |
| ord_mwbrmhnn001 | XOM | sell | 136096.1419091366 | 0 (post-position) | XOM-trend-fast15-slow20 | 1794380171745 / [] / none |
| ord_mw9t6cic001 | AAPL | buy | 141312.9888959618 | 0.15 | AAPL-trend-fast10-slow20 | 1794261845460 / [] / none |
| ord_mw5whdjb015 | IWM | sell | 141937.97682567086 | 0 (post-position) | IWM-mean_reversion-entry1-5-period10 | 1794025534151 / [] / none |
| ord_mw5whdin013 | XLE | sell | 139343.6876199101 | 0 (post-position) | XLE-trend-fast10-slow20 | 1794025534124 / [] / none |
| ord_mw4fm4yh011 | IWM | buy | 140302.1091535659 | 0.1500024920839336 | IWM-mean_reversion-entry1-5-period10 | 1793936736664 / [] / none |
| ord_mw4fm4wv009 | NVDA | buy | 7769.7516268930995 | 0.008306808436916101 | NVDA-mean_reversion-entry1-period20 | 1793936736604 / [] / none |
| ord_mw2yqwl6007 | GLD | sell | 143870.3728617861 | 0.15004994629788648 | GLD-momentum-lookback30-threshold0 | 1793847939450 / [] / none |
| ord_mw2yqwkb005 | GLD | buy | 151693.69493485094 | 0 (post-position) | GLD-momentum-lookback30-threshold0 | 1793847939419 / [] / none |
| ord_mw2yqwjq003 | XLE | buy | 7937.429618201354 | 0.008275605456823322 | XLE-trend-fast10-slow20 | 1793847939395 / [] / none |
| ord_mw1i3kdg001 | XOM | buy | 5383.523802494726 | 0.005476444401281057 | XOM-trend-fast10-slow30 | 1793759510498 / [] / none |
| ord_mw0ehexn003 | GLD | sell | 147336.0557821971 | 0.15004655316073132 | GLD-momentum-lookback30-threshold0 | 1793692971994 / [] / none |
| ord_mw0eheuq001 | GLD | buy | 152374.02308076035 | 0 (post-position) | GLD-momentum-lookback30-threshold0 | 1793692971889 / [] / none |
| ord_mvy7m2pa007 | NVDA | buy | 150000 | 0.1501351216094485 | NVDA-mean_reversion-entry1-period20 | 1793560499758 / [] / none |
| ord_mvy7m2nz005 | GLD | sell | 150000 | 0.15009005403241946 | GLD-momentum-lookback30-threshold0 | 1793560499710 / [] / none |
| ord_mvy7m2mj003 | XOM | buy | 150000 | 0.15004501350405122 | XOM-trend-fast10-slow30 | 1793560499658 / [] / none |
| ord_mvy7m2kv001 | XLE | buy | 150000 | 0.15 | XLE-trend-fast10-slow20 | 1793560499599 / [] / none |

## 3. Orders refused or rejected

**None recorded.** No order in the snapshot has a rejected or cancelled status and no `riskApproval` records a violation. Two observations qualify this: the code refuses an order inside `submitOrder` before `portfolio.executeOrder` is called (`risk-engine.js:282–296`), so a refusal writes **no record at all** — the office keeps no rejection trail and refusals cannot be audited from state; and `decisions` contains only 2 entries, both `action: "skipped"` / `reason: "already at target"` (IWM-mean_reversion-entry1-5-period10 and AAPL-trend-fast10-slow20), so the decision trail for the 23 orders placed exists only as free-text `reason` strings on the orders.

## 4. Risk-opening audit

- **No order in the book opened risk with a strategy the office records as not promoted at a time covered by a recorded promotion — but the book cannot evidence that for 5 orders.** The code rule is `risk-engine.js:120–132`: if the order opens risk (`opens > 0`), its `strategyId` must be in `approvedStrategies()`, i.e. `strategies.json` records `status === 'promoted'`.
- 14 of 23 orders open or add risk (`measured.reduceOnly` false or null); 9 reduce risk (`reduceOnly: true`), including 3 explicit `orphan exit` orders whose `reason` names a not-promoted strategy (ord_mwk6t684001 XOM-trend-fast30-slow40, ord_mwe95qfj003 GLD-momentum-lookback30-threshold0, ord_mwe95qen001 NVDA-mean_reversion-entry1-period20) — correctly allowed, since the code never blocks a risk-reducing order (`risk-engine.js:18–20`).
- All 14 risk-opening orders carry a `riskApproval` with `warnings: []` and no violation, i.e. the engine accepted them.
- **However**, for 5 risk-opening orders the only recorded promotion of the named strategy **postdates the order**: ord_mvy7m2kv001 (XLE buy, createdAt 1793560499599) vs XLE-trend-fast10-slow20 promotedAt 1793847294308; ord_mvy7m2mj003 (XOM buy, createdAt 1793560499659) and ord_mw1i3kdg001 (XOM buy, createdAt 1793759510500) vs XOM-trend-fast10-slow30 promotedAt 1793936094454; ord_mw4fm4yh011 (IWM buy, createdAt 1793936736665) and ord_mwlnh9en003 (IWM buy, createdAt 1794977871071) vs IWM-mean_reversion-entry1-5-period10 promotedAt 1795021119598. The snapshot retains only the latest promotion, so whether an earlier promotion covered these orders cannot be determined from the office's own records.
- **Promoted strategy ids the office holds (status `promoted`):** `IWM-mean_reversion-entry1-5-period10` (promotedAt 1795021119598, promotedBy quality_assurance, demotedAt null) and `AAPL-trend-fast10-slow20` (promotedAt 1794261845411, promotedBy out-of-sample-validation, demotedAt null). The other 12 strategies carry `status: "research"`.

## 5. Limits as enforced in code vs the book as measured

| Limit (rule in `risk-engine.js`) | Limit value (code) | Measured in the snapshot | Result |
|---|---|---|---|
| One instrument, `max_position_pct` (189) | 0.2 | largest measured `postPositionPctOfNav` 0.15004710648749103; live positions AAPL 140110.24343934542 and IWM 140039.1280393664 vs NAV 933314.1086730307 (each ≈15.01%, computed from those values) | within limit |
| Whole book, `max_gross_exposure` (203) | 1.0 | `account.gross` 280149.37147871184 / NAV 933314.1086730307 = 0.3001662236489955 (30.02%); highest post-order measured 0.7495915880694515 (ord_mw4fm4yh011) | within limit |
| Leverage, `max_leverage` (214) | 2.0 | `account.leverage` 0.3001662236489955x | within limit |
| Drawdown, `max_drawdown` (136) | 0.25 | `account.drawdownPct` 0.06668589132696925 (6.67%) | within limit |
| Daily loss, `max_daily_loss` (147) | −0.05 | **no account-level daily-change figure**; lowest measured `dailyChangePct` −0.04851372589834912 (ord_mw4fm4yh011) | within limit on the evidence held, not evidenced for the day |
| Open positions, `max_open_positions` (229) | 6 | `account.openPositions` 2; highest post-order measured 5 (ord_mw4fm4yh011, ord_mw4fm4wv009) | within limit |
| Trades per day, `max_daily_trades` (242) | 20 | `risk.tradesToday` 1; highest measured `tradesToday` 3 (ord_mvy7m2pa007) | within limit |
| One order, `max_order_notional` (162) | 0.2 | largest measured `orderPctOfNav` 0.1501351216094485 (ord_mvy7m2pa007) | within limit |
| Order floor, `min_notional` (171) | 5000 IDR | smallest order notional 5383.523802494726 (ord_mw1i3kdg001) | within limit |

Kill switch: `risk.killSwitch` false. Account: NAV 933314.1086730307, cash 653164.7371943189, gross 280149.37147871184, net 280149.37147871184, realizedPnl −60151.396956456316, feesPaid 5797.358301904978.

## 6. Gaps and observations

- **G1 — The promotion rule is not auditable from the office's own records.** `riskApproval` stores `checkedAt`, `warnings` and `measured` only; it records neither the strategy id nor the promoted-strategy list read at check time. The link between a risk-opening order and a promoted strategy survives only in the desk's free-text `reason`.
- **G2 — Promotion/demotion history is not retained.** Each strategy keeps one `promotedAt`/`demotedAt` pair and the snapshot's `promotions` and `demotions` arrays are **empty**, although the record shows an IWM promotion on the day (promotedAt 1795021119598) and seven demotions by `desk-remeasurement` (XLE-trend-fast10-slow20, XOM-trend-fast10-slow30, XOM-trend-fast10-slow40, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20, JPM-mean_reversion-entry1-period30 at demotedAt 1794261521858–1794261521873, and XOM-trend-fast30-slow40 at 1794889407125). Five risk-opening orders therefore cannot be tied to a recorded prior promotion (section 4).
- **G3 — Two demotions have no accountable actor.** `XOM-trend-fast15-slow20` (demotedAt 1794468977279, demotedBy null, notes "out-of-sample sharpe -0.21 is below 0.5") and `JPM-mean_reversion-entry1-5-period10` (demotedAt 1794977870840, demotedBy null, notes "sharpe 0.98 is below 1"). A demotion with no recorded actor breaks the separation-of-duties trail.
- **G4 — Records contradict each other on XOM-trend-fast15-slow20.** Its `validation` records `result: "pass"` with notes "OOS Sharpe 0.6079 on 19 trades sits just above the 0.5 floor", while its demotion notes say "out-of-sample sharpe -0.21 is below 0.5"; it was promoted at 1794468337225 and demoted 10 minutes later at 1794468977279.
- **G5 — Corrupted audit evidence string.** `AAPL-trend-fast10-slow20.validation.evidence` repeats "re-measured on 290 bars (2025-09-15 to 2026-11-06)" dozens of times; the current measurement is recorded in `notes` as 297 bars to 2026-11-17. The evidence pointer no longer identifies a single measurement.
- **G6 — No rejection trail (section 3) and a thin decision trail:** `decisions` holds 2 skip entries for a day of 23 orders.
- **G7 — Standing rules are not in the standing-rules file.** `docs/agency-decisions.md` (read for this check) contains no risk-limit, strategy-promotion, separation-of-duties or "not a licensed broker" section; the enforceable limits live only in `business-config.js:185–193` and the promotion rule only in `risk-engine.js:120–132`. The office's business rules are therefore recorded in code but not in its decision log.
- **O1 — Observation, not a breach:** the daily-loss check is `daily.percent <= -0.05`, so −4.85% is allowed and there is no buffer below the 5% limit (measured low −0.04851372589834912).
- **O2 — Observation:** three orders sit just above the 5000 IDR floor (5383.523802494726, 7769.7516268930995, 7937.429618201354) — the desk scaled them down to fit the 20% one-instrument and one-order caps.

## 7. Status statement

This office conducts research and simulated (paper) trading only; it is not a licensed broker, investment adviser or fund manager, and nothing in this report is a regulatory or compliance certification.
