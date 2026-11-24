# Standing compliance patrol — 2026-11-25 23:35

**Source:** `/home/stocks/state/business-snapshot.json`, generatedAt 1795556529804. Read-only: no state written, no order placed, no publishing.

## Verdict: CLEAR with one reported refusal

* **Orders:** 28 on record, all `filled`; 28/28 carry a `riskApproval` with a `backingStrategy` — no risk was opened without a promoted strategy.
* **Decisions (7 promoted rules):** five `skipped` with reasons ("no entry signal" ×4, "already at target" ×3 — one appears for both GLD variants), and one `refused`: `CL-mean_reversion-entry1-period10` on `"data integrity: 30.9% of expected sessions missing"`. The refusal is correct: the data-integrity patrol independently marks CL non-tradable. It is reported here, not hidden.
* **Refusals ledger:** `refusals: []`, `refusalCount: 0` — the CL decision is recorded as a desk decision rather than a ledger refusal; the substance is visible and correct, but the ledger does not count it. Noted as a reporting nuance, not a rule breach.
* **Risk state:** kill switch off; 0 trades today (cap 20); 2 open positions (cap 6); largest position 15.50% of NAV (cap 20%); gross 30.44% (cap 100%); leverage 0.304× (cap 2×); drawdown 7.19% (cap 25%); daily loss 0.19% (cap 5%). No limit is breached or loosened.
* **Mandate boundary:** this is an AI research and simulated-trading office. Live trading, real capital and external publishing remain off; no credential or broker path was touched. Nothing here enables real-money trading.

## Note worth carrying forward

CL's promoted validation metrics rest on a 114-bar series with 51 missing sessions; until a clean series is restored and the evidence re-measured, that promotion should not open new risk. NVDA is non-tradable on an implausible 31.5% move and GC has no cached series — neither may be opened.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
