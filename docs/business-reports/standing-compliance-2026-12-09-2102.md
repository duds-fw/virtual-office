# Standing compliance patrol — 2026-12-09 21:02

**Source.** `state/business-snapshot.json` (generatedAt 1796821338077). Simulated capital 1,000,000 IDR; no live trading or real capital.

## Account
NAV 910,745.92 IDR; cash 912,303.23; gross exposure 274,863.08; net -1,557.31; committed notional 275,853.58; leverage 0.303x; realised P&L -80,532.42; fees 9,712.17; drawdown 8.93%; open positions 2 (GLD short 138,210.20, AAPL long 136,652.88); tradesToday 1; killSwitch false.

## Hard limits (observed vs limit)
Position 0.1500/0.20; gross 0.3017/1.0; leverage 0.303/2; drawdown 0.0893/0.25; daily loss not measurable (no day-open NAV in snapshot); open positions 2/6; daily trades 1/20; min order 5,070.14 IDR (floor 5,000); largest order 0.1500 of NAV (ceiling 0.20). No breach shown.

## Orders and settlement
30 orders, 30 fills, all `filled`; 0 filled orders without a matching fill; 0 unreconciled settlements. Every `riskApproval.warnings` is empty. Risk-increasing orders carry `reduceOnly: false`/null and are backed by promoted strategies; risk-reducing exits carry `reduceOnly: true`.

## Notable orders
- `ord_mwu2xtwj001` (GLD sell, 5,070.14 IDR) is risk-increasing (`reduceOnly: false`) and correctly tagged; backed by promoted `GLD-momentum-lookback30-threshold0`.
- Historical unbacked openings, all closed by reduceOnly orphan exits: `ord_mwg5m68m001` (XOM buy, unpromoted `XOM-trend-fast30-slow40`), `ord_mw4fm4yh011` (IWM buy, no backing strategy at order time), `ord_mw4fm4wv009` (NVDA buy, no backing strategy). No new unbacked risk this intake.

## Refusals
`refusals: []`, `refusalCount: 0`; no trade refusal this intake. The four decisions are skips (`already at target` / `no entry signal`). Validation refusals exist only inside strategy validation blocks and all attach to demoted/research strategies.

## Promotions and demotions
Currently promoted: `GLD-momentum-lookback30-threshold0`, `IWM-mean_reversion-entry1-5-period10`, `AAPL-trend-fast10-slow20`, `XMRUSD-mean_reversion-entry2-period30` (re-promoted 1796821337878 after a desk-remeasurement demotion; re-measured metrics clear all five criteria). `GLD-momentum-lookback30-threshold0-02` demoted by quality_assurance (OOS Sharpe 0.41 < 0.5). No promoted strategy carries a refused validation block.

## Live trading / real capital
None evidenced: capital recorded as simulated 1,000,000 IDR, fills priced in IDR, promotions cite "simulated trading only"; no broker connection, live routing, or funding evidence.

## Conclusion
Clear. No limit breach, no unsettled order, no unbacked new risk, no trade refusal. Open items are historical (three closed unbacked openings) and the unmeasurable 5% daily-loss ceiling (no day-open NAV in snapshot). No action required.