# Standing Compliance Patrol — 2026-11-25 04:42

Snapshot generatedAt 1795581729885 (source: state/business-snapshot.json, read-only).

## Order evidence
- 28 orders; all 28 carry `riskApproval`.
- 2 approvals carry `backingStrategy.promotedAt`: ord_mwu2xtwj001 (GLD, 1795154863611), ord_mwn41qbt001 (IWM, 1795066165915).
- `measured.reduceOnly`: 11 reduceOnly=true exits; 17 risk-opening orders (false/null).
- Risk-opening with promoted backing: 1/17 → 16 of 17 missing promoted evidence (verified, matches recent ticks).
- All orders lacking promoted backing: 26/28; the other evidenced order is a reduce-only exit.

## Desk decisions (7)
- XOM-trend-fast10-slow30 / XOM — skipped, "no entry signal".
- GLD-momentum-lookback30-threshold0 / GLD — skipped, "already at target".
- IWM-mean_reversion-entry1-5-period10 / IWM — skipped, "no entry signal".
- AAPL-trend-fast10-slow20 / AAPL — skipped, "already at target".
- CL-mean_reversion-entry1-period10 / CL — refused, "data integrity: 30.7% of expected sessions missing".
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped, "no entry signal".
- GLD-momentum-lookback30-threshold0-02 / GLD — skipped, "already at target".

## Hard limits vs observed state
- Position 20%: max post 15.00%; gross 100%: max post 74.96% (now 30.14%) — within.
- Leverage 2: max post 0.75 (now 0.3014); drawdown 25%: account 6.66%, max strategy 23.6% — within.
- Daily loss 5%: worst order change -4.85% (net now ~0.002%); open positions 6: max post 5, now 2 — within.
- Trades/day 20: now 0, max 3; min notional 5,000 IDR: min 5,070.14; order ≤20% NAV: max 15.00% — within.
- No limit is looser than configured; no breach observed.

## Safety and consistency
- `risk.killSwitch` false; no live-trading or real-capital flag enabled; simulated paper_only book.
- Reporting gap: `refusalCount: 0` / `refusals: []` vs 1 recorded desk refusal (CL, 30.7% sessions missing) — under by 1.
- `validation.result: "pass"` + nested `validation.refused` + `demotedAt` on 4: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10 — contradicts top-level `demotions: []` (other records carry demotedAt too).
- All 16 strategy ids verified in `strategies[]`; order/decision/promotion references resolve to declared ids.

Verdict: within every hard limit and kill switch off, but evidence, refusal and demotion records are inconsistent — compliance gaps open.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
