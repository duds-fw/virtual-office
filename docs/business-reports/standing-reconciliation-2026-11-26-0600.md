# Standing Settlement Patrol — 2026-11-26

- **Task:** task_7zecu8 — Standing settlement patrol (phase Monitoring, owner fin, est. 0.25h)
- **Snapshot:** /home/stocks/state/business-snapshot.json (generatedAt 1795641129921, book date 2026-11-26)
- **Scope:** paper book, simulated capital, reporting currency IDR; patrol between scheduled intakes

## Cash / settlement integrity

- **NAV = cash + net:** NAV 933,396.185 / cash 933,411.283 / net −15.097 → residual ~0. **OK (exact)**
- **Gross vs net exposure:** gross 281,307.456 = long 140,646.179 + short 140,661.276; net −15.097 (long − short). **OK**
- **Leverage:** gross / NAV = 0.3014 (30.14%), limit 2.0. **OK**

## Positions / P&L / fees

- **Open positions:** 2 — AAPL buy (unrealised −201.20); GLD sell (unrealised +4,255.09). Consistent with account.openPositions = 2.
- **Realised P&L:** −63,738.225. **Fees paid:** 6,919.481.

## Risk posture (paper book)

- Kill switch OFF; drawdown 0.0666% (limit 0.25); open positions 2 (limit 6); daily trades today 0 (limit 20); max order notional 0.55% of NAV (limit 20%).

## Verdict

**CLEAR** within tolerance — NAV = cash + net holds exactly, gross/net exposure consistent, no cash or position mismatch. No order placed.
