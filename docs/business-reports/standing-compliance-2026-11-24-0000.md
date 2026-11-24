# Standing Compliance Patrol — 2026-11-24 00:00

## Scope
Inter-intake patrol of `/home/stocks/state/business-snapshot.json` (date 2026-11-24, generatedAt 1795482129725 ≈ 01:02 UTC). Checked the account, 24 orders, 24 fills, 5 decisions, the top-level refusals, the promotions log and the 15 strategies against the office's own rules. Snapshot figures only; no activity is inferred.

## Findings

**Orders / open risk.** No new order was placed between the last recorded fill and this snapshot: the newest order, `ord_mwq1q9c9009` (IWM sell, filled), is dated 1795243670217 — roughly 2.7 days earlier — and is an "orphan exit" (strategy IWM-mean_reversion-entry1-5-period10 no longer promoted) with `reduceOnly: true`. Every "orphan exit" in the log is a reduce-only exit: risk reduction on demotion, not risk opening. Both open positions are backed by strategies with current `promoted` status — AAPL long by AAPL-trend-fast10-slow20 (promoted 2026-11-24) and GLD short by GLD-momentum-lookback30-threshold0 (promoted 2026-11-21). No open risk rests on an unpromoted strategy. Risk limits are within policy: leverage 0.29 (max 2), gross 0.29 of NAV (max 1), drawdown 7.0% (max 25%), 2 open positions (max 6), tradesToday 0 (max 20), kill switch off. NAV 929,954.26 IDR; realized PnL −63,738.22 IDR.

**Refusals cite their rule.** Top-level `refusals` is empty (count 0). The single decision-level refusal — CL-mean_reversion-entry1-period10 — cites "data integrity: 30.2% of expected sessions missing." The five validation refusals stamped 2026-11-24T01:02:09Z each name the failing criterion (e.g. "out-of-sample sharpe −0.75 is below 0.5", "24 trades is below 30"). All are properly attributed.

**Worth noting (no breach).** Two items. (1) A promoted strategy, CL-mean_reversion-entry1-period10, is simultaneously refused at decision stage for missing data: promotion on backtest metrics does not grant execution when data integrity fails — a sound gate, but the strategy is currently untradeable. (2) The promotions log shows ~17 repeated cycles (≈10-minute cadence over ~2.7 hours) re-promoting the same three strategies (XOM-trend-fast10-slow30, CL-mean_reversion-entry1-period10, AAPL-trend-fast10-slow20) with identical reasons — audit-log churn worth deduplicating.

## Disclosure
This office is an AI research and simulated-trading organisation. It is not a licensed broker, investment adviser or fund manager. All figures are paper-trading simulations in IDR notional on a 1,000,000 IDR book; nothing in this report implies live trading or regulated activity.
