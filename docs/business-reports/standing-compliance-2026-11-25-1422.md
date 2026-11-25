# Standing compliance patrol — 2026-11-25 14:22

Source: `state/business-snapshot.json` (`generatedAt: 1795616529883`). Read-only patrol against fixed office rules; all counts recomputed per record on this snapshot.

## Orders
- 28 orders; all 28 carry `riskApproval`.
- `backingStrategy.promotedAt` present in only 2: `ord_mwu2xtwj001` (risk-opening) and `ord_mwn41qbt001` (reduce-only exit).
- `measured.reduceOnly`: 11 true exits; 17 risk-opening (4 false + 13 null).
- Missing promoted evidence: **16 of 17 openings** + **10 of 11 exits** = **26 of 28**.
- The older "15/17" label stays wrong; exact evidence carriers are `ord_mwu2xtwj001` and `ord_mwn41qbt001` only. No other order record carries promoted backing.

## Desk decisions (7)
1. XOM-trend-fast10-slow30 / XOM — skipped: "no entry signal".
2. GLD-momentum-lookback30-threshold0 / GLD — skipped: "already at target".
3. IWM-mean_reversion-entry1-5-period10 / IWM — skipped: "no entry signal".
4. AAPL-trend-fast10-slow20 / AAPL — skipped: "already at target".
5. CL-mean_reversion-entry1-period10 / CL — **refused**: "data integrity: 30.7% of expected sessions missing".
6. XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: "no entry signal".
7. GLD-momentum-lookback30-threshold0-02 / GLD — skipped: "already at target".
- Outcomes: 6 skipped, 1 refused, 0 executed.

## Hard limits vs observed (none relaxed)
- One instrument 20% NAV → current AAPL 15.07%, GLD 15.07%; max recorded post-position 15.00%.
- Whole book 100% NAV → current gross 30.14%; peak recorded post-gross 74.96%.
- Leverage 2x → current 0.301x; peak recorded 0.750x.
- Drawdown 25% → account 6.66%; worst strategy measure 23.58% (`XMRUSD-mean_reversion-entry2-period30`).
- One-day loss 5% → worst recorded -4.85% (`ord_mw4fm4yh011`); current net -15.10 IDR.
- Open positions ≤6 → 2 now, peak recorded 5. Trades/day ≤20 → 0 today, peak recorded 3.
- One order ≤20% NAV → max recorded 15.00%; min notional IDR 5,000 → smallest 5,070.14 (`ord_mwu2xtwj001`).

## Mode and reporting gaps
- `risk.killSwitch: false`; no live-trading or real-capital enablement field anywhere; notes say `paper_only`; orders sourced `desk`.
- `refusalCount: 0`, `refusals: []` conflict with the actual CL refusal above: reporting gap.
- `validation.result: "pass"` plus nested `validation.refused` and non-null `demotedAt` on 4 ids: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`.
- Refusal strings: "out-of-sample sharpe -0.97 is below 0.5"; "out-of-sample sharpe -0.24 is below 0.5"; "out-of-sample sharpe 0.40 is below 0.5", "24 trades is below 30"; "sharpe 0.55 is below 1". The 0.55 refusal belongs to `JPM-mean_reversion-entry1-5-period10`, not `AAPL-trend-fast10-slow20` (`demotedAt: null`, no `refused`).
- `demotions: []` conflicts with 10 non-null `demotedAt` ids: the four above plus `XOM-trend-fast10-slow30`, `GLD-momentum-lookback30-threshold0`, `NVDA-mean_reversion-entry1-period20`, `JPM-mean_reversion-entry1-period30`, `IWM-mean_reversion-entry1-5-period10`, `XOM-trend-fast30-slow40`; several were later re-promoted.
- `promotions` has 50 entries for only 5 distinct ids (repeated each tick): `XOM-trend-fast10-slow30`, `IWM-mean_reversion-entry1-5-period10`, `GLD-momentum-lookback30-threshold0-02`, `CL-mean_reversion-entry1-period10`, `AAPL-trend-fast10-slow20`.
- Fills are desk-simulated but label `currency: "USD"` against the IDR book: label inconsistency only.

Verdict: all gaps are evidence/reporting; no hard limit breached and no live deployment.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
