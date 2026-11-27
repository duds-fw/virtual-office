# Standing compliance patrol — 2026-11-27 14:22

Source: `state/business-snapshot.json` (generatedAt 1795760530041).

**Orders/refusals.** 28 orders, all `filled`, none rejected; latest GLD sell 5,070.14 IDR, "GLD-momentum-lookback30-threshold0: target weight -1.00". Historic exits: "orphan exit: strategy \"IWM-mean_reversion-entry1-5-period10\" is not promoted" (plus XOM/GLD/NVDA). Five `skipped` decisions: "already at target" ×3, "no entry signal" ×2. `refusals: []`, `refusalCount: 0`, `demotions: []`; killSwitch `false`.

**Failed checks (verbatim).** `validation.refused`: "out-of-sample sharpe -1.14 is below 0.5"; "out-of-sample sharpe 0.31 is below 0.5"; "out-of-sample sharpe -0.36 is below 0.5"; "out-of-sample sharpe 0.02 is below 0.5"; "24 trades is below 30"; "sharpe 0.55 is below 1"; "9 out-of-sample trades is below 10". `result: fail`: NVDA "sharpe 0.57 is below 1; out-of-sample sharpe -0.63 is below 0.5"; JPM "sharpe 0.89 is below 1"; XOM "out-of-sample sharpe 0.21 is below 0.5"; CL "trades 22 < 30", "out-of-sample trades 6 < 10"; AUDUSD "minSharpe 0.8684228192094684 < 1".

**Hard limits.** Largest instrument 15.3% vs 20%; gross book 30.58% vs 100%; leverage 0.3058x vs 2x; drawdown 6.69% vs 25%; daily loss: no current value (last `dailyChangePct` -0.00000387, 2026-11-24) vs 5%; open positions 2 vs 6; trades today 0 vs 20; largest order 15.01% vs 20%. No breach in recorded values; daily loss unverified.

**Live/capital.** File records capital 1,000,000 IDR, NAV 933,129.06 IDR, cash 933,411.28 IDR, desk-sourced filled orders and USD-coded fills. No mode flag, broker or custody field: it evidences an internal book, not live execution or real capital.
