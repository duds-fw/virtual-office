# Standing compliance patrol — 2026-11-21 00:27

**Verdict: COMPLIANT** — all ten hard-limit fields UNCHANGED and within bound.

Source (sole authority): `state/business-snapshot.json`; `date` 2026-11-20, `generatedAt` 1795192030742 (16:27:10 UTC / 00:27:10 UTC+8; advanced from prior tick 1795190830803). NAV 931,748.83 IDR. Promotion evidence cross-checked against `state/business-candidates.json` (`generatedAt` 1795177064516, unchanged). Snapshot `date` remains 2026-11-20 while this report is dated 2026-11-21 00:27 UTC+8 — the tick crossed midnight UTC+8; the later `generatedAt` confirms the new instant.

## Eight hard limits — bound / measured / result

| # | Limit | Bound | Measured (source) | Result |
|---|---|---|---|---|
|1|One instrument|20% NAV|15.01% (GLD/IWM tied; 139,846.23/NAV)|UNCHANGED|
|2|Whole book|100% NAV|44.93% (gross 418,651.63/NAV)|UNCHANGED|
|3|Leverage|2x|0.4493x (`account.leverage`)|UNCHANGED|
|4|Drawdown|25%|6.83% (`account.drawdownPct` 0.0682512)|UNCHANGED|
|5|Daily loss|5%|−4.85% worst per-order (ord_mw4fm4yh011)|UNCHANGED|
|6|Open positions|6|3 (`account.openPositions`)|UNCHANGED|
|7|Trades/day|20|2 (`risk.tradesToday`)|UNCHANGED|
|8|One order|20% NAV|16.35% (ord_mw0eheuq001, 152,374.02/NAV)|UNCHANGED|

No limit is looser than stated.

## Measured detail

- **One order:** max `order.notionalIdr` 152,374.02 (ord_mw0eheuq001, a `reduceOnly` exit) ÷ NAV 931,748.83 = **16.3536%** (bound 20%). Min notional 5,383.52 (ord_mw1i3kdg001) vs the 5,000 floor. NO top-level `orderPctOfNav` on any order — size derived from notional ÷ NAV.
- **Max position:** GLD **15.01%** (short, 139,846.23) and IWM **15.01%** (long, 139,846.23) tied; AAPL **14.91%** (long, 138,959.16). Bound 20%; none at cap.
- **Gross** 44.93% (418,651.63/NAV) of 100%. **Net** 138,959.16. **Cash** 792,789.66. **Leverage** 0.4493x of 2x. **Drawdown** 6.83% of 25%.
- **Open positions** 3/6. **tradesToday** 2/20. Kill switch off (`risk.killSwitch: false`).
- **Worst per-order daily change** −4.85% (ord_mw4fm4yh011, `riskApproval.measured.dailyChangePct` −0.0485137). This is a per-order field, NOT an account-level daily loss. NO account-level `dailyChangePct` — present only under `order.riskApproval.measured`.

## Boundary flags — compliance policy `paper_only`

Live trading **OFF**; real capital **OFF**; external publishing **OFF**. Simulated/paper trading only. The company is not a licensed broker, investment adviser or fund manager. Source basis: GLD strategy note "cleared the compliance policy: paper_only, tradable_instrument, validated". The boundary rests on this compliance policy, not on any numeric field — do not infer a looser regime from the measured figures.

## Confirmations

- 0 riskApproval warnings — all 26 orders' `warnings` = [].
- All 26 orders `filled`, each with a matching fill (26 fills).
- All 10 `risk.limits` fields UNCHANGED: maxPositionPct 0.2, maxGrossExposurePct 1, maxLeverage 2, maxDrawdownPct 0.25, maxDailyLossPct 0.05, maxOpenPositions 6, maxDailyTrades 20, maxOrderNotionalPct 0.2, minNotionalIdr 5000, killSwitchFile `risk-kill-switch`.
- NO account-level `dailyChangePct`; NO top-level `orderPctOfNav` (both exist only under `order.riskApproval.measured`) — neither fabricated.
- 4 promoted strategies, current `promotedAt`: AAPL-trend-fast10-slow20 1795192030534; IWM-mean_reversion-entry1-5-period10 1795192030539; XOM-trend-fast10-slow30 1795192030547; GLD-momentum-lookback30-threshold0 1795154863611 (older, retained). Three re-validated this tick; none demoted (`demotions` []).
- Promotion gate upheld: each of the 4 promoted strategies carries independent validation (`validation.result: "pass"`; `validatedBy` `quality_assurance` or `out-of-sample-validation`) with a dated evidence reference. No strategy is promoted without it.
- Candidates: menu 41, evaluated 1107, 40 entries, 4 passing (`.passes: true`); criteria unchanged — minSharpe 1, maxDrawdown 0.25, minTrades 30, minOutOfSampleTrades 10, requireOutOfSampleSharpe 0.5. OOS figures read only from nested `metrics.outOfSample`; no top-level `outOfSampleSharpe`/`outOfSampleTrades` exist on candidate records — none used or fabricated.
- No risk opened without a promoted strategy: all 3 open positions (AAPL/GLD/IWM) and all 4 current `decisions[]` (all `skipped`) map to promoted strategies.
- No order placed this patrol: the order set is the same 26 orders / 26 fills as the prior 23:47 patrol; no new order id appeared. `promotions` [].
- Risk-reducing orders never blocked (none placed this patrol): the historical `reduceOnly` exits in the snapshot are all `filled` with 0 warnings; no risk-reducing order was submitted during this patrol.

**Final verdict: COMPLIANT** — all hard limits within bound, no limit loosened, paper-only boundaries intact.
