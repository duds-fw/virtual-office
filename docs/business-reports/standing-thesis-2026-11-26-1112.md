# Standing Thesis Refresh — 2026-11-26 11:12

**Strongest now — `AAPL-trend-fast10-slow20`** (US equities, AAPL, nasdaq, USD; trend fast 10 / slow 20; 302 bars, 2025-09-15 to 2026-11-24). Strongest metric: **hold-out Sharpe 1.665891457495249** — the highest of any candidate clearing all five office criteria in `state/business-candidates.json` (2026-11-26; 40 candidates, 1148 evaluated). Max drawdown 0.1236806841735733 (12.37% of a 25% ceiling), 40 trades, 11 hold-out trades. Lifecycle: **promoted** (registry `state/strategies.json`, status `promoted`, promotedAt 1795662729622), simulated only.

**What would change the call.** Watch **out-of-sample trades = 11** against the floor of 10: one trade fewer and the bar fails. Next tightest: **in-sample Sharpe 1.1570810321551992 against the floor of 1** (0.1571 headroom). Drawdown is not binding (12.37% of 25%); the hold-out Sharpe would have to fall from 1.6659 to the 0.5 floor. Fewer than 10 hold-out trades or sub-1 in-sample Sharpe weakens it; a hold-out Sharpe above 1.6659 strengthens it.

**Runner-up.** `XMRUSD-mean_reversion-entry2-period30` (crypto, kraken, mean reversion period 30 / entry 2) is next on the same metric — hold-out Sharpe 1.4373870665859416 against 1.665891457495249, the one metric separating them — and carries the thinnest promoted drawdown margin, 0.23584288710294107 (23.58% of 25%).

**Promotion bar this cycle.** Met: six shortlist candidates clear all five checks (`passes: true`) and all six are already `promoted`, so nothing is queued. The nearest non-promoted candidate `AUDUSD-momentum-lookback30-threshold0` (fx) was refused again on 2026-11-26 — validation `fail`: in-sample Sharpe 0.8684228192094684, 0.1316 short of the floor of 1, and its hold-out Sharpe 2.243696369488268 does not cancel that gate — so it stays in research and is not proposed for promotion.

**Scope.** Read-only: nothing promoted, retired, re-parameterised or ordered. Promotion is by independent validation, into simulated trading only; live trading, real capital and external publishing stay off.

**Sources.** `state/business-candidates.json` (2026-11-26; criteria: minSharpe 1, maxDrawdown 0.25, minTrades 30, minOutOfSampleTrades 10, requireOutOfSampleSharpe 0.5), `state/strategies.json` (statuses, validation record, promotion history).
