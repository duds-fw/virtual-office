# Standing compliance report — 2026-11-17 09:26

Snapshot: `state/business-snapshot.json` (generatedAt 1794897169788). Limits quoted from `virtual-office/risk-engine.js` (rules) and `business-config.js` (`config.risk`).

## 1. Hard limits as the code enforces them

| Limit (code) | Value | Measured in snapshot | Verdict |
|---|---|---|---|
| `maxPositionPct` | 0.2 | AAPL 140,364 IDR / NAV 933,848 = 15.03% | PASS |
| `maxGrossExposurePct` | 1.0 | gross 140,364 / NAV = 15.03% | PASS |
| `maxLeverage` | 2.0 | 0.1503x (`account.leverage`) | PASS |
| `maxDrawdownPct` | 0.25 | 6.62% (`account.drawdownPct`) | PASS |
| `maxDailyLossPct` | 0.05 | no account-level daily-change field; last measured `dailyChangePct` −4.85% (`ord_mw4fm4yh011`) | UNVERIFIABLE |
| `maxOpenPositions` | 6 | 1 (`account.openPositions`) | PASS |
| `maxDailyTrades` | 20 | 1 (`risk.tradesToday`) | PASS |
| `minNotionalIdr` | 5,000 | smallest order 5,383.52 IDR (`ord_mw1i3kdg001`) | PASS |
| `maxOrderNotionalPct` | 0.2 | largest opening order 150,000 IDR = 15.0% of NAV | PASS |
| kill switch (`risk-kill-switch`) | engaged ⇒ refuse all | `risk.killSwitch` = false | PASS |

Missing field for the daily-loss limit: `account.dailyChangePct` (also `risk.dailyChangePct`) is absent.

## 2. Orders worth noting

- **No refusal is recorded.** All 23 orders carry `status: "filled"`; no `riskApproval.violations` key exists on any order. Refusal history cannot be verified from this snapshot.
- **Large share of NAV.** Largest order `ord_mw0eheuq001` (GLD buy, 152,374 IDR, ~15.5% of the 982,240 IDR NAV at the time; reduce-only, so exempt from the order-size cap). Largest opening order 150,000 IDR = 15.0% of NAV (`ord_mvy7m2pa007` NVDA, `ord_mvy7m2nz005` GLD, `ord_mvy7m2mj003` XOM, `ord_mvy7m2kv001` XLE).
- **Orphan exits after a demotion** (risk-reducing, correctly allowed): `ord_mwk6t684001` XOM sell 137,833 IDR; `ord_mwe95qfj003` GLD reduce-buy 141,401 IDR; `ord_mwe95qen001` NVDA sell 135,009 IDR — each reason names a strategy that is no longer promoted.
- **Fills.** All 23 fills match their order's side, units and price exactly. No size mismatch.

## 3. Strategy discipline

Promoted strategies (3) and the evidence the snapshot carries:

| Strategy | Sharpe ≥1 | Held-out Sharpe ≥0.5 | Trades ≥30 | DD ≤25% | OOS trades ≥10 | Evidence |
|---|---|---|---|---|---|---|
| `IWM-mean_reversion-entry1-5-period10` | 1.65 | 1.27 | 67 | 4.4% | 20 | `validation.result: pass`, QA, promotedAt set |
| `JPM-mean_reversion-entry1-5-period10` | 1.00 | 1.92 | 64 | 5.2% | 13 | `validation.result: pass`, QA, promotedAt set |
| `AAPL-trend-fast10-slow20` | 1.16 | 1.69 | 40 | 12.4% | 11 | `validation.result: pass`, out-of-sample-validation, promotedAt set |

All three clear the five criteria on the metrics in the snapshot. Seven strategies carry `demotedAt`/`demotedBy` after a desk re-measurement (e.g. `XOM-trend-fast30-slow40`, out-of-sample Sharpe 0.21 < 0.5), and their positions were closed.

## 4. Live-trading / real-capital discipline

PASS. The snapshot contains no broker, credential, live-trading or real-capital field of any kind; capital is the simulated 1,000,000 IDR and every fill is a synthetic IDR-priced fill. `business-config.js` sets `boundaries.liveTrading = false` and `boundaries.realCapital = false`; the only mode mention in the snapshot is the AAPL strategy note `paper_only`.

## 5. Findings

1. **Refusal history is unverifiable** — no order has a non-`filled` status and no `riskApproval.violations` key exists; a refusal would be invisible in this snapshot.
2. **`promotions` ledger is empty** while three strategies carry `status: "promoted"`; promotion evidence exists only inside the strategy records, not in the ledger.
3. **`demotions` ledger is empty** while seven strategies carry `demotedAt`/`demotedBy`.
4. **Daily-loss limit is unverifiable** — missing `account.dailyChangePct`; the last recorded reading, −4.85%, sits at 97% of the 5% limit.
5. **Promotion notes disagree with the metrics** — IWM notes cite OOS Sharpe 1.33 / 21 OOS trades vs metrics 1.274 / 20; JPM notes cite Sharpe 1.007 and OOS Sharpe 1.623 vs metrics 1.0005 / 1.918. Both still pass; the recorded figures are inconsistent. (`AAPL-trend-fast10-slow20`'s `validation.evidence` is one sentence concatenated ~35 times — evidence quality, not a breach.)

**Verdict: FINDINGS (5).**
