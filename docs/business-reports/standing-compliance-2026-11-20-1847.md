# Standing compliance patrol — 2026-11-20 18:47

**Verdict: CLEAR** — all eight hard limits UNCHANGED and within bound.

Source (sole authority): `state/business-snapshot.json`; `date` 2026-11-20, `generatedAt` 1795171630913 (10:47:10 UTC / 18:47:10 UTC+8). NAV 931,748.83 IDR.

## Eight hard limits — bound / measured / result

| # | Limit | Bound | Measured (source) | Result |
|---|---|---|---|---|
|1|One instrument|20% NAV|15.01% (GLD/IWM tied; 139,846.23/NAV)|UNCHANGED|
|2|Whole book|100% NAV|44.93% (gross 418,651.63/NAV)|UNCHANGED|
|3|Leverage|2x|0.4493x (`account.leverage`)|UNCHANGED|
|4|Drawdown|25%|6.83% (`account.drawdownPct` 0.06825)|UNCHANGED|
|5|Daily loss|5%|−4.85% worst per-order (ord_mw4fm4yh011)|UNCHANGED|
|6|Open positions|6|3 (`account.openPositions`)|UNCHANGED|
|7|Trades/day|20|2 (`risk.tradesToday`)|UNCHANGED|
|8|One order|20% NAV|16.35% (ord_mw0eheuq001, 152,374.02/NAV)|UNCHANGED|

No limit is looser than stated.

## Measured detail

- **One order:** max `order.notionalIdr` 152,374.02 (ord_mw0eheuq001) ÷ NAV 931,748.83 = **16.35%** (bound 20%). No top-level `orderPctOfNav` on any order — size derived from notional ÷ NAV.
- **Max position:** GLD **15.01%** and IWM **15.01%** (tied, 139,846.23 each); AAPL **14.91%** (138,959.16). Bound 20%.
- **Gross** 44.93% (418,651.63/NAV) of 100%. **Leverage** 0.4493x of 2x. **Drawdown** 6.83% of 25%.
- **Open positions** 3/6. **tradesToday** 2/20.
- **Worst per-order daily change** −4.85% (ord_mw4fm4yh011, `riskApproval.measured.dailyChangePct` −0.0485137). NO account-level `dailyChangePct` — per-order only.

## Boundary flags — compliance policy `paper_only`

Live trading **OFF**; real capital **OFF**; external publishing **OFF**. Not a licensed broker, adviser or fund manager. Source basis: GLD strategy note "cleared the compliance policy: paper_only, tradable_instrument, validated".

## Confirmations

- 0 riskApproval warnings — all 26 orders' `warnings` = [].
- All 26 orders `filled`, each with a matching fill.
- Kill switch off (`risk.killSwitch: false`).
- All 10 `risk.limits` fields UNCHANGED (incl. `minNotionalIdr` 5000, `maxOrderNotionalPct` 0.2, `killSwitchFile` `risk-kill-switch`).
- NO account-level `dailyChangePct`; NO top-level `orderPctOfNav` (both exist only under `order.riskApproval.measured`).
- 4 promoted strategies, current `promotedAt`: XOM-trend-fast10-slow30 1795171630537; IWM-mean_reversion-entry1-5-period10 1795171630529; AAPL-trend-fast10-slow20 1795171630522; GLD-momentum-lookback30-threshold0 1795154863611 (older, retained).
- No risk-opening order without a promoted strategy: all 3 open positions (AAPL/GLD/IWM) and all four current `decisions[]` map to promoted strategies.
- Risk-reducing orders never blocked: all `reduceOnly` exits filled with 0 warnings, incl. orphan exits naming unpromoted strategies (ord_mwk6t684001, ord_mwe95qfj003, ord_mwe95qen001).
- Market integrity: 28 instruments, 26 tradable; 2 standing untradable exclusions CL (missing sessions) and GC (no cached series); `gaps` = [] (`state/business-market.json`, `generatedAt` 1795171630891).
