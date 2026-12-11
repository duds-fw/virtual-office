# Standing Settlement Patrol — 2026-12-12 04:31

**Task:** task_3t1tfj (Standing settlement patrol) | **Owner:** fin (Finance & Operations — Settlement & Reconciliation)
**Produced by:** orchestrator (direct; the delegation budget for this tick was spent on the risk, compliance and data-integrity lanes)
**State read:** `/home/stocks/state` — the office's live state, named by `site.json` `stateDir` and by the running service. Every figure below is read from that directory, not from a scratch state.
**Business date:** 2026-12-12 (office clock, Asia/Jakarta). **Ledger clock:** UTC.
**Capital:** 1,000,000 IDR, SIMULATED. This office is not a licensed broker, investment adviser or fund manager.

## 1. Settlement state — the ledger ties out

`portfolio.js reconcile` returned `reconciled: true` with **5 of 5 checks OK**:

| Check | Result | Ledger | Valued |
|---|---|---:|---:|
| NAV equals cash plus position value | OK | implied 911,274.16 | NAV 911,274.16 |
| Cash matches the ledger | OK | 911,274.16 | 911,274.16 |
| GLD is priced | OK | — | — |
| IWM is priced | OK | — | — |
| Drawdown measured against the peak | OK | peak 1,000,000 | NAV 911,274.16 |

**Equity bridge — NAV reconstructed from the peak (this is the settlement proof):**

| Step | Amount (IDR) | Running NAV |
|---|---:|---:|
| Peak NAV (initial capital) | 1,000,000.00 | 1,000,000.00 |
| Realised P&L (43 closed legs) | −83,470.68 | 916,529.32 |
| Unrealised P&L (open book, GLD short) | +5,569.24 | 922,098.56 |
| Fees paid (20 bps one way) | −10,824.40 | **911,274.16** |

The reconstruction lands on the reported NAV to the last kopeck (911,274.1616268582). Nothing is unexplained.

## 2. Why cash and NAV are the same number

The book holds one long and one short of almost identical size, so the two offset:

| Position | Side | Value (IDR) | Signed value |
|---|---|---:|---:|
| GLD | sell (short) | 136,734.03 | −136,734.03 |
| IWM | buy (long) | 136,734.03 | +136,734.03 |
| **Net position value** | | | **0.00** |

Gross exposure is 273,468.06 (30.01% of NAV) while net exposure is zero. NAV = cash + net position value = 911,274.16 + 0.00. This is arithmetic, not an error, but it is a presentation trap: a report that reads only "cash = NAV" will conclude the office holds no positions. It holds two.

## 3. Ledger

- `portfolio.jsonl` holds **5,970 lines**: NAV marks plus fills.
- Mark cadence on the last two sessions: 145 and 106 NAV points. The mark is written on every desk cycle, so the book is re-valued continuously rather than once a day.
- **Fills recorded on the ledger**: 1 (2026-12-09), 3 (2026-12-10), 2 (2026-12-11) — in UTC ledger dates.
- The last NAV point on the ledger is at **2026-12-11T21:23:54.775Z**, office date 2026-12-12, NAV 911,274.16 — the same figure as the snapshot. No gap between the ledger and the desk's published state.

## 4. Activity and cost of settlement

- **43 orders, 43 fills, 0 refusals.** Every order in the office's life filled; nothing was rejected by the risk engine, so no rejection is missing from the record.
- Total one-way notional settled: 5,412,199 IDR (fees 10,824.40 at 20 bps one way, per `business-config.js` `costs.oneWayBps`).
- Fees are **11.8% of the realised loss**. That ratio is the settlement office's number to watch: the loss is not only bad trades, it is the cost of taking them.

## 5. Findings

1. **No settlement defect.** No unreconciled difference, no unpriced position, no orphan fill, no missing ledger entry.
2. **Fees are material relative to the loss.** 10,824.40 IDR of fees against 83,470.68 IDR of realised loss. Turnover is the cheapest lever the office has and the report is the place to say so.
3. **The equity bridge, not the cash line, is the reportable number.** NAV and cash coincide only because the book is currently offset. A future reader must not read "cash = NAV" as "flat book".

## 6. Recommendation

Hold. Settlement is sound and the ledger ties. Continue to publish the equity bridge (peak → realised → unrealised → fees → NAV) beside the account summary, and keep an eye on the fee-to-loss ratio.
