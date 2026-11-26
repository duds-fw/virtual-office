# Standing portfolio patrol — 2026-11-27 03:27

Sources: `/home/stocks/state/business-snapshot.json` (2026-11-27) and
`/home/stocks/state/business-market.json` (2026-11-27), after this tick's desk run.

**CLEAR — the book is whole, reconciled and uncommitted.** 2 of 6 position slots used, 0 of 20
trades today, 0 risk-engine refusals, kill switch off. The book has been idle because no promoted
rule fired, not because a limit stopped it.

## What the book holds

| Position | Side | Units | Price (IDR) | Value (IDR) | % of NAV | Unrealised (IDR) |
|---|---|---|---|---|---|---|
| AAPL | buy | 0.02179093985297899 | 6,521,692.78 | 142,113.82 | 15.23% | +1,266.44 |
| GLD | sell | 0.023709775007278763 | 6,005,760.45 | 142,395.23 | 15.26% | +2,521.14 |
| **Gross** | | | | **284,509.04** | **30.49%** | **+3,787.57** |
| **Net** | | | | **−281.41** | **−0.03%** | |

NAV 933,129.87 · cash 933,411.28 · capital 1,000,000 IDR · realised −63,738.22 · fees 6,919.48.

## Uncommitted capacity — and why it stays uncommitted

- Gross headroom to the 100% line: **648,620.82 IDR (69.51% of NAV)**.
- Per-position headroom: 44,512.16 IDR on AAPL, 44,230.74 IDR on GLD (both at 76% of the 20% line).
- Position slots free: **4 of 6**.
- The desk's own decisions on this run: all five promoted strategies were skipped — three
  "already at target", two "no entry signal". Capacity is idle by signal, not by limit.

So the office's own standing order ("never idle") and the market are pulling against each other.
The book cannot manufacture an entry: `no order opens risk unless a promoted strategy stands
behind it`, and no promoted rule fired.

## What the book has cost so far

Since inception the book has paid 6,919.48 IDR of fees on 3,459,740.28 IDR of traded notional —
exactly 20 bps, the office's own one-way cost model — and has realised −63,738.22 IDR. That is
6.37% of the starting capital lost on realised trades, and the drawdown still stands at 6.6870%
against the 25% ceiling. Unrealised is +3,787.57 IDR. The book is ahead by 0.40% of capital and
behind by 3.17% on realised trades; the gap is the cost of the strategy churn that the promotion
sweep has been doing.

## The universe

29 instruments on the roster, **26 tradable, 3 not**:

| Symbol | Why it is not tradable |
|---|---|
| NVDA | a 31.48% move on 2026-11-23 is beyond what a stock can do (limit 30%) |
| CL | 30.5% of expected sessions missing (51 of 167) |
| GC | no cached series |

The market file's `gaps` array is **still empty** while those three are untradable. That is the
same reporting thread as `dec_s4umv` — unchanged for the fourth consecutive patrol, and it is a
reporting defect, not a trading one: the verdicts are carried per instrument, the aggregate
`gaps` list does not mirror them.

Neither the FX family (5) nor the indices family (2) has ever produced a promoted rule, and the
only Monero rule in the book has never fired an entry the desk could act on. That is where the
next candidates must come from.

All 28 orders on record are market orders with one price per fill. There is no spread, size,
quote or depth figure anywhere in the market file, so no liquidity judgement can be priced from
the record — the same absence as `dec_af90q`.
