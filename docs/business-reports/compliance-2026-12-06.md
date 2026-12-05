# Compliance and policy check — business day 2026-12-06

**Role:** `broker_dealer_compliance` · Promotion gate, compliance sign-off · task `task_pff0li` · simulated capital only (live trading OFF, real capital OFF, external publishing OFF — `business-config.js` → `MANDATE.boundaries`).

**Standing.** The office is an AI research and simulated-trading organisation: **not** a licensed broker, investment adviser or fund manager, and it does not present itself as one (`MANDATE.boundaries.note`). This is an internal policy check against the office's own rules — not a regulatory filing, audit opinion or conformity claim; the office "is not certified to any standard" and "no compliance claim is created" (`agency-decisions.md` 259–262, 575–576).

**Evidence.** `state/business-snapshot.json` (`date: "2026-12-06"`, `generatedAt` 1796504448806 = 2026-12-05 21:00:48 UTC = 2026-12-06 04:00:48 Asia/Jakarta), `business-config.js` → `RISK`, `agency-decisions.md`. The snapshot was regenerated mid-check (`generatedAt` 1796503848946 on first read); orders, fills, refusal fields, strategy statuses and demotions were identical in both copies.

## 1. Orders placed on 2026-12-06 — there are none

Of the 30 orders, **no order and no fill carries a 2026-12-06 date** under UTC or Asia/Jakarta: the four newest are stamped 2026-12-05 03:27:42 UTC (10:27:42 +07), the next pair 2026-12-03 08:17:45 UTC. `risk.tradesToday` is 0, and `decisions[]` holds 4 entries, all `skipped` (GLD and XMRUSD "already at target", IWM and AAPL "no entry signal") for the four promoted strategies — consistent with a desk run that placed nothing because every strategy was skipped. `decisions[]` has no timestamp field, so the record cannot date it.

The last session actually traded (2026-12-05) is the book reviewed:

| order | side | notional IDR | measured (risk approval) | backing strategy | warnings |
|---|---|---|---|---|---|
| `ord_mx9uqtdr005` | GLD buy | 145,085.26 | reduceOnly true; postPos 0; postGross 0.14949; postLev 0.15177; openPos 1 | `GLD-momentum-lookback30-threshold0` promotedAt 1796441262088 | [] |
| `ord_mx9uqtf0007` | GLD sell | 139,200.70 | reduceOnly null; orderPct 0.15005; postGross 0.29959; postLev 0.30187; openPos 2 | same | [] |
| `ord_mx9uqtga009` | AAPL sell | 138,730.47 | reduceOnly true; postPos 0; postGross 0.15009; postLev 0.15009; openPos 1 | `AAPL-trend-fast10-slow20` promotedAt 1796441262057 | [] |
| `ord_mx9uqthk011` | XMRUSD buy | 139,200.70 | reduceOnly null; orderPct 0.15014; postGross 0.30027; postLev 0.30027; openPos 2 | `XMRUSD-mean_reversion-entry2-period30` promotedAt 1796441262121 | [] |

Previous session (2026-12-03): `ord_mx7a841o001` / `ord_mx7a8432003`, both backed. **All 30 orders carry a `riskApproval` and `status: "filled"` — the engine approved every one and refused none.**

**Limits.** `risk.limits` (1350–1361) matches `business-config.js` → `RISK` value for value. The book is inside every limit: gross 278,401.40 / nav 926,880.24 = 30.0% (`maxGrossExposurePct` 1.0), leverage 0.3004 (`maxLeverage` 2.0), drawdown 7.31% (`maxDrawdownPct` 0.25), 2 open positions (`maxOpenPositions` 6), kill switch false. Worst measured values over all 30 orders: 0.15015 of `maxPositionPct` 0.2 and of `maxOrderNotionalPct` 0.2; 0.7496 of gross 1.0; 0.7496 of leverage 2.0; 5 of 6 positions; 3 of 20 trades.

## 2. Orders refused — none; what the counter does not cover

`refusals: []` (3130) and `refusalCount: 0` (3131): no order-level refusal exists in the file. Refusals live elsewhere, and the single counter covers none of it.

| where | n | what it holds |
|---|---|---|
| `refusals[]` + `refusalCount` (3130–3131) | 0 | order rejections only — empty |
| `demotions[]` (3434–3440) | 1 | `GLD-momentum-lookback30-threshold0-02`, 2026-12-05 00:57:52 UTC, `quality_assurance`: "promotion refused: out-of-sample sharpe 0.36 is below 0.5" |
| `strategies[*].validation.refused` (1442, 1614, 1878, 1970, 2234, 2498, 2762) | 7 | promotion refusals stamped 2026-12-06 03:50:48 and 04:00:48 +07 — **on the day under review**: XLE-10/20 oos sharpe −1.40; XOM-10/30 oos 0.45; GLD-02 oos 0.44; CL-10 9 oos trades; JPM-10 sharpe 0.54; XOM-10/40 24 trades; XOM-15/20 oos −0.70 (floors: oos sharpe 0.5, sharpe 1, trades 30, oos trades 10) |
| `orders[*].riskApproval.warnings` | 30/30 `[]` | no warning was ever recorded against an order |

So the counter reads **0** while the file holds **8 refusal events** that are not order rejections — 7 of them stamped inside the business day reported.

## 3. Risk opened without a promoted strategy behind it

An order opens risk when `reduceOnly` is null/false. Of 30 orders, 10 carry `riskApproval.backingStrategy`; of the other 20, 9 are `reduceOnly: true` closures and **11 open risk with no backing-strategy link**:

| order | when (+07) | strategy in `reason` | promotion provable from the record? |
|---|---|---|---|
| `ord_mw1i3kdg001` | 2026-11-04 09:31:50 | XOM-trend-fast10-slow30 | **no** — the only promotion stamp on record, 1795664529705, is 2026-11-13 |
| `ord_mw2yqwl6007` | 2026-11-05 10:05:39 | GLD-momentum-lookback30-threshold0 | yes — promoted 1793847294308, demoted 1794261521867 |
| `ord_mw2yqwjq003` | 2026-11-05 10:05:39 | XLE-trend-fast10-slow20 | yes — same promotion window |
| `ord_mw4fm4yh011` | 2026-11-06 10:45:36 | IWM-mean_reversion-entry1-5-period10 | **no** — promotion stamp on record is 2026-11-19 |
| `ord_mw4fm4wv009` | 2026-11-06 10:45:36 | NVDA-mean_reversion-entry1-period20 | yes — promoted 1793560499530, demoted 1794261521868 |
| `ord_mw9t6cic001` | 2026-11-10 07:44:05 | AAPL-trend-fast10-slow20 | **no** — registry `promotedAt` is 2026-12-05 |
| `ord_mwd8hwod005` | 2026-11-12 17:16:17 | AAPL-trend-fast10-slow20 | **no** — same |
| `ord_mwg5m68m001` | 2026-11-14 18:18:56 | XOM-trend-fast30-slow40 | yes — promoted 1794645536239, 100 s earlier; demoted 1794889407125 |
| `ord_mwlnh9en003` | 2026-11-18 09:17:51 | IWM-mean_reversion-entry1-5-period10 | **no** — promotion stamp on record is 2026-11-19 |
| `ord_mwokutrj005` | 2026-11-20 10:27:43 | GLD-momentum-lookback30-threshold0 | yes — order `ord_mwu2xtwj001` carries its promotion stamp 1795154863611, 52 ms earlier |
| `ord_mwokutsg007` | 2026-11-20 10:27:43 | IWM-mean_reversion-entry1-5-period10 | yes — promoted 1795066165915, demoted 1795243670044 |

**Conclusion.** Every strategy id a risk-opening order names is in the registry, and for 6 of the 11 the record proves the cited strategy was promoted at the order's timestamp. For the other 5 it does not: the registry keeps one `promotedAt`/`demotedAt` pair per strategy (overwriting the earlier promotion) and `promotions[]` begins 2026-12-01. So `ac_promotion` ("No order opens risk unless a promoted strategy is on record in the strategy registry") is consistent with the record but **not proved by it** for those 5. Four closing orders (`ord_mwq1q9c9009`, `ord_mwk6t684001`, `ord_mwe95qfj003`, `ord_mwe95qen001`) read "orphan exit: strategy … is not promoted" — the desk exits a demoted strategy's position rather than trading it.

## Findings

- **F1 — `refusalCount` is the only refusal counter and it under-counts.** Rule: `MANDATE.operatingRules` ("Failed checks, rejected orders, losses and incidents are reported, never hidden"); D14 "How this is measured" (`agency-decisions.md` 915–918: the daily report carries "every refusal by the risk engine … reported as zero, not omitted"). Record: `refusalCount` 0 (3131) vs 1 `demotions[]` entry and 7 `validation.refused` stamps. At stake: the counter reads **0 refusals on a day the file records 7** (03:50:48 and 04:00:48 +07, 2026-12-06). It is right for order rejections only; the promotion gate has no counter.
- **F2 — `validation.result` still reads "pass" on all seven refused strategies.** Record: `"pass"` (1437, 1609, 1873, 1965, 2229, 2493, 2757) on the same objects whose nested `validation.refused.failures` records a failure. At stake: 7 of 7 — a consumer keying on `validation.result` reads seven passes where seven refusals occurred.
- **F3 — The promotion log stops on 2026-12-01.** Record: `promotions[]` holds 50 entries, all `at` between 1796142130344 (2026-12-01 16:22:10 UTC) and 1796147530451 (2026-12-01 17:52:10 UTC). At stake: at least **8 named promotion events** absent from the only append-only promotion log — 1796285864781 (GLD, 2026-12-03 08:17:44 UTC), 1796441262057/088/121 (AAPL, GLD, XMRUSD, 2026-12-05 03:27:42 UTC), 1796504448296/352/367/422 (AAPL, GLD, IWM, XMRUSD, 2026-12-05 21:00:48 UTC): every promotion that authorised a December order, and every promotion the registry now shows.
- **F4 — 11 risk-opening orders carry no `backingStrategy` link** (§3). At stake: 11 orders, 1,147,952.66 IDR notional. The link is present on the 10 orders from 2026-12-03 onward, absent on every order before it; the registry cannot close the gap because it holds one `promotedAt` per strategy.
- **F5 — The demotion log and the validation stamp disagree on the same refusal.** Record: `demotions[0].reason` "out-of-sample sharpe **0.36** is below 0.5" (3439) vs `validation.refused.failures` "…**0.44**…" (2766) and `metrics.outOfSample.sharpe` 0.4423326380992397 (2743). The 0.36 figure has no measurement behind it in the file. At stake: 1 strategy, 1 demotion, 2 conflicting numbers.
- **F6 — Near-limit measurements carry no warning.** Rule: `business-config.js` → `RISK`. Records: `ord_mw4fm4yh011` `measured.dailyChangePct` −0.04851372589834912 (857) and `ord_mw4fm4wv009` −0.048497918007304255 (887) against `maxDailyLossPct` 0.05 — **97.0% of the daily-loss ceiling** — both `warnings: []` (852, 882); `ord_mwu2xtwj001` `notionalIdr` 5,070.14 (372) against `minNotionalIdr` 5,000, `warnings: []` (376). The record carries no rule id, so it does not say whether a warning was owed; it says the measurement sat within 0.15 pp of a configured ceiling with the warning array empty. No limit was breached.
- **F7 — Validator and promoter are the same role on every live strategy.** Record: `validation.validatedBy` = `promotedBy` for all four promoted strategies (`quality_assurance` GLD/IWM/AAPL, `qa` XMRUSD; 1701–1708, 2143–2150, 2321–2328, 2671–2678). Observation, not a breach: the mandate asks for independent validation of a strategy, not a two-person rule between validator and promoter, and no rule in the read set defines one.

**Not carried by the record:** the price used for 24 of 30 orders (`measured.priceSource`/`priceIdr` exist only on the six orders of 2026-12-03 and 2026-12-05); a strategy's promotion state at a past date (the registry overwrites `promotedAt`); the date of `decisions[]`; any rule id on a risk approval; a counter for promotion refusals.

**Verdict for the gate:** the configured limits were respected on every order the record holds and no order was refused. The gap is in the refusal and promotion audit trail, not in the trading itself — one counter covers one class of refusal (F1), seven refused promotions still read "pass" (F2), the promotion log misses every December promotion (F3), and 11 risk-opening orders cannot be tied to a promotion from the record alone (F4). Reportable gaps, not breaches of a configured limit.
