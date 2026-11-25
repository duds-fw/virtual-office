# Standing compliance patrol — 2026-11-25 14:32

Source: `state/business-snapshot.json` (`generatedAt: 1795617129866`). Counts recomputed per record on THIS snapshot.

## Orders
- 28 orders; all 28 carry `riskApproval`.
- Promoted backing (`backingStrategy.promotedAt`) on 2 only: `ord_mwu2xtwj001` (opening), `ord_mwn41qbt001` (exit).
- `measured.reduceOnly`: 11 true exits, 17 openings (4 false, 13 null).
- Missing promoted evidence: 16/17 openings + 10/11 exits = **26/28**; the old "15/17" label stays wrong.
- Correction to 14:22: peak position/order is 15.01% (`ord_mvy7m2pa007`), not 15.00%.
- Gaps: `ord_mwn41qbt001` promotedAt 1795066165915 is absent from the `IWM-mean_reversion-entry1-5-period10` ledger (1795617129571); `ord_mwe95qfj003` is `buy` yet labelled "orphan exit" with `reduceOnly: true`.

## Desk decisions (7)
1. XOM-trend-fast10-slow30 / XOM — skipped: "no entry signal".
2. GLD-momentum-lookback30-threshold0 / GLD — skipped: "already at target".
3. IWM-mean_reversion-entry1-5-period10 / IWM — skipped: "no entry signal".
4. AAPL-trend-fast10-slow20 / AAPL — skipped: "already at target".
5. CL-mean_reversion-entry1-period10 / CL — refused: "data integrity: 30.7% of expected sessions missing".
6. XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: "no entry signal".
7. GLD-momentum-lookback30-threshold0-02 / GLD — skipped: "already at target".
- Outcomes: 6 skipped, 1 refused, 0 executed.

## Hard limits vs observed (none relaxed)
- 20%/instrument: AAPL/GLD 15.07%, peak 15.01% (`ord_mvy7m2pa007`); 100%/book: gross 30.14%, peak 74.96%; 2x leverage: 0.301x now, 0.750x peak.
- 25% drawdown: account 6.66%, worst strategy 23.58% (`XMRUSD-mean_reversion-entry2-period30`); 5%/day: worst -4.85% (`ord_mw4fm4yh011`), net -15.10 IDR now.
- ≤6 positions: 2/peak 5; ≤20 trades/day: 0/peak 3; ≤20%/order: max 15.01%; min IDR 5,000: smallest 5,070.14 (`ord_mwu2xtwj001`). All within limits.

## Mode and reporting gaps
- `killSwitch: false`; no live-trading or real-capital enablement; notes `paper_only` (`GLD-momentum-lookback30-threshold0`, `XMRUSD-mean_reversion-entry2-period30`); orders `source: "desk"`; simulated fills label `currency: "USD"` against the IDR book.
- `refusalCount: 0`, `refusals: []` vs 1 desk refusal plus 4 nested strategy refusals: reporting gap.
- Pass + `refused` + `demotedAt` on 4: `XLE-trend-fast10-slow20` (-0.97 OOS), `XOM-trend-fast15-slow20` (-0.24 OOS), `XOM-trend-fast10-slow40` (0.40 OOS; 24 trades), `JPM-mean_reversion-entry1-5-period10` (sharpe 0.55). The 0.55 is JPM's, not `AAPL-trend-fast10-slow20` (no `refused`, `demotedAt: null`).
- Three more pass records keep `demotedAt`: `XOM-trend-fast10-slow30`, `GLD-momentum-lookback30-threshold0`, `IWM-mean_reversion-entry1-5-period10` (re-promoted).
- `demotions: []` vs 10 demoted ids: the 7 above plus `NVDA-mean_reversion-entry1-period20`, `JPM-mean_reversion-entry1-period30`, `XOM-trend-fast30-slow40`.
- `promotions`: 50 entries for 5 ids repeated each tick: `XOM-trend-fast10-slow30`, `IWM-mean_reversion-entry1-5-period10`, `GLD-momentum-lookback30-threshold0-02`, `CL-mean_reversion-entry1-period10`, `AAPL-trend-fast10-slow20`.
- Text mismatches: `XOM-trend-fast10-slow30` reason says "13 OOS trades" vs metrics 17; `CL-mean_reversion-entry1-5-period10` notes say "oos trades 6 < 10" vs metrics 5.

Verdict: gaps are evidence/reporting only; no hard limit breached and no live deployment.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
