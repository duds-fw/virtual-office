# Standing compliance patrol — 2026-11-24 02:04

**Finding.** No new order or top-level refusal in this patrol window; no open risk under an unpromoted strategy. One decision refusal and five promotion refusals carry stated causes. One record-hygiene observation below.

**Checked.** File-only review of `state/business-snapshot.json` (generatedAt 1795485729734): account, positions, 27 orders, 27 fills, decisions, promotions and strategy validation. No other source was used.

**Orders.** All 27 orders are `filled`, each with a matching fill, and every `riskApproval.warnings` is empty. The newest, `ord_mwq1q9c9009` (IWM sell, createdAt 1795243670217), is a `reduceOnly` orphan exit because `IWM-mean_reversion-entry1-5-period10` is not promoted; it left two positions open. No later order exists. Earlier orphan exits closed XOM, GLD and NVDA positions after their strategies left promoted status — risk-reducing, not new exposure.

**Risk held.** Six strategies are promoted: XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20, CL-mean_reversion-entry1-period10, XMRUSD-mean_reversion-entry2-period30 and GLD-momentum-lookback30-threshold0-02. Only two positions are held: AAPL long (0.02179094 units, IDR 136,327.90, unrealised IDR -4,519.48) under AAPL-trend-fast10-slow20, and GLD short (0.02284800 units, IDR 134,724.92, unrealised IDR +5,121.31) under GLD-momentum-lookback30-threshold0. Both strategies are promoted; the other four hold nothing. NAV IDR 929,954.26, drawdown 7.00%.

**Refusals.** Top-level `refusals` is empty (`refusalCount: 0`). The one `refused` decision is CL — "data integrity: 30.2% of expected sessions missing" — a specific cause, and CL holds no position. Five validation refusals at 02:02:09Z cite numeric criteria (e.g. "out-of-sample sharpe -0.75 is below 0.5", "24 trades is below 30"). No refusal lacks a cause. Observation: those five still show `validation.result: "pass"` beside the fresh refusal, though all remain `research`; the recent promotions list names four IDs, while the other two promoted strategies carry only strategy-level `promotedAt`. Neither produced exposure.

**Status and wording.** Every record is a simulated order, fill or paper NAV; nothing implies live execution, client funds or regulated activity. This office is an AI research and simulated-trading organisation, not a licensed broker, investment adviser or fund manager.

**Limitation.** Only one order records `backingStrategy`; earlier orders' promotion authority is inferred from strategy IDs and later orphan exits, not proven by this snapshot alone.
