# Standing compliance patrol — 2026-11-24 15:02

**Scope and source.** Out-of-cycle patrol between scheduled intakes. Sole evidence: `state/business-snapshot.json`, generated 2026-11-24T07:02:09Z (15:02 local). No trading or state-changing action was taken.

**Clear finding.** No new order or fill has been recorded since `fil_mwu2xtwj002` / `ord_mwu2xtwj001` at 02:32:47Z in the earlier desk run; that stamp is historical, not fresh. No new risk opened in this window.

**Account.** NAV 929,940.53 IDR; cash 933,411.28; gross 275,514.44; net -3,470.76; realised P&L -63,738.22; fees 6,919.48; drawdown 7.01%; leverage 0.296; two open positions (AAPL long 136,021.84 IDR, unrealised -4,825.54; GLD short 139,492.60 IDR, unrealised +5,423.77). Kill switch off; `tradesToday` 1.

**Order worth noting.** `ord_mwu2xtwj001` (GLD sell, 5,070.14 IDR, reason `GLD-momentum-lookback30-threshold0: target weight -1.00`) carries `riskApproval.measured.reduceOnly: false`. It adds to the existing GLD short and is therefore risk-INCREASING, not a risk-reducing exit. Its backing strategy was promoted earlier, so promotion cover is present. Historical risk-reducing exits carry `reduceOnly: true`; older opening orders carry `null`. One historical opening, `ord_mwg5m68m001` (XOM buy, reason `XOM-trend-fast30-slow40: target weight 1.00`), names a strategy that remains `research` and was never promoted — distinct from the demoted `XOM-trend-fast10-slow40`. No equivalent new opening appears in this window.

**Refusals and decisions.** Six decisions: five skipped — three "already at target", two "no entry signal" — and one refused, CL-mean_reversion-entry1-period10, "data integrity: 30.9% of expected sessions missing". Each cites its cause. Standing record-hygiene tension persists: `refusals`/`refusalCount` are empty/zero although decisions records that refusal; and the same CL strategy is promoted on validation metrics while the desk refused its data. The risk engine blocks its orders, so no CL risk opened, but the records conflict.

**Not verifiable.** The 5% daily-loss ceiling (`maxDailyLossPct` 0.05) cannot be cleared from this snapshot: no current-day P&L or day-open NAV is present.

**Promotions.** The 50-entry rolling window shows a fresh four-strategy batch at 07:02:09Z; a stable total of 50 does not mean no new promotions.

This office is an AI research and simulated-trading organisation, not a licensed broker, investment adviser or fund manager. All capital is simulated IDR.
