# Standing Reconciliation Report — 2026-11-13 07:48

Source: `/home/stocks/state/business-snapshot.json` (generatedAt `1794527313100`). Patrol only; no board, state, code, or task changes.

## Verdict

**PASS.** No reconciliation break: NAV = cash + net to floating-point precision; gross = sum of position values to floating-point precision (5e-14); open positions count matches; 18 orders and 18 fills in 1:1 correspondence; all orders `filled`; no risk warnings; no orphaned or pending items.

## NAV / Cash / Gross Reconciliation

- Starting capital: 1,000,000 IDR.
- NAV: `938406.0467449874` IDR.
- Cash: `803950.4100682868` IDR.
- Net: `134455.6366767005` IDR (longs less short).
- Reconciliation: cash + net = `938406.0467449873` = NAV to floating-point precision (delta ~1e-13); reverse check (NAV − cash = net) confirms no drift.
- Gross exposure: `417257.5926325675` IDR = NVDA `135009.23514668035` + GLD short `141400.97797793348` + AAPL `140847.37950795362`, balanced to floating-point precision (sum `417257.59263256745`).
- Gross / NAV: 44.46% (`leverage 0.4446450383390993`), inside the 100% gross-exposure cap and 2.0 leverage limit.
- Open positions: 3, matching `account.openPositions` (NVDA, GLD, AAPL).
- NAV construction: 1,000,000 − 4,407.20 fees − 36,895.63 realized − 20,291.12 unrealised = 938,406.05 IDR, reconciled.

## Orders and Fills

- Orders filed: 18, every one with status `filled`. All 18 `riskApproval.warnings` arrays empty.
- Fills ledger: 18 fills, one per order (order→fill ids map 1:1; no orphaned fill, no unfilled order, no pending/queued order).
- Symbols traded across the ledger: AAPL, XOM, IWM, XLE, NVDA, GLD (entry and close-out legs). Current book retains NVDA and AAPL longs plus the GLD short; XOM, IWM and XLE were fully exited and carry zero post-position share.
- `tradesToday`: 0; the 20-trade daily cap is not approached. Desk decisions this cycle were all `skipped` (IWM and JPM below notional floor; AAPL already at target), so no new execution occurred this cycle.
- Promotions/demotions this snapshot: none recorded (`promotions` and `demotions` arrays empty).

## PnL and Fees

- Realized PnL: `-36895.632838392994` IDR (cumulative realized losses on closed legs).
- Fees paid: `4407.1988202598195` IDR (commission/fees across all fills).
- Aggregate realized result including fees: `-41302.83165865281` IDR before any unrealised movement.
- Unrealised PnL on the current book: NVDA `-22760.51648021276`, GLD short `+2469.394883852626`, AAPL `0` → total `-20291.121596360134` IDR, consistent with NAV below starting capital.
- GLD short is the only position carrying positive unrealised PnL at this tick.

## Open Positions (3)

1. NVDA (equities, buy) — 0.042757690342175206 units @ 3,157,542.75 IDR, value 135,009.24 IDR, unrealised −22,760.52 IDR.
2. GLD (etfs, sell/short) — 0.021305066894913596 units @ 6,636,964.75 IDR, value 141,400.98 IDR, unrealised +2,469.39 IDR.
3. AAPL (equities, buy) — 0.02179093985297899 units @ 6,463,575.25 IDR, value 140,847.38 IDR, unrealised 0 IDR.

GLD short is intact: side `sell`, units match the momentum open, unchanged since that fill, no reduce-only close having entered since. Short weight is 33.89% of gross (141,400.98 / 417,257.59). No open position breaches the 20% per-position cap (largest: GLD 15.07% of NAV); NVDA 14.39%, AAPL 15.01% of NAV. Each sits at the nominal 15% target weight.

## Cash and Position Detail

- Cash 803,950.41 IDR (80.40% of base). Open value 417,257.59 IDR across 3 symbols; net after short 134,455.64 IDR. Cash+gross exceeds NAV by the short notional; only cash+net equals NAV.

## Data-Integrity Exceptions

None recorded in this snapshot: no CL/GC entries, no missing or malformed fields encountered in account, positions, orders, fills, risk, strategies, decisions, promotions or demotions. (Market-feed quality exceptions for CL/GC are not evaluated here; only `business-snapshot.json` was consulted per patrol scope.)

## Drawdown and Risk

- Current drawdown: 6.1594% of starting capital, within the 25% maxDrawdown limit with 18.84 percentage points of headroom.
- Deterioration vs base: NAV 938,406.05 IDR vs 1,000,000 IDR, a −61,593.95 IDR shortfall driven by −36,895.63 realized, −20,291.12 open unrealised, and −4,407.20 fees.
- Leverage 0.4446, well inside the 2.0 cap; gross 44.46% of NAV inside 100%. killSwitch false; no risk warnings on any of the 18 orders. Book holds no futures, so feed gaps do not block settlement.

## Next Actions

1. Continue routine reconciliation patrols; this tick shows no break and no escalation is warranted.
2. Keep GLD short monitoring as usual — it is the only position carrying positive unrealised PnL (+2,469.39 IDR).
3. Keep NVDA unrealised-loss monitoring in place; it is the source of the current drawdown at −22,760.52 IDR.
4. Escalate only on a future mismatch: NAV ≠ cash + net, gross ≠ sum of position values, order/fill count mismatch, or a new pending order. No dispatch or board change required from this report.
5. No data-integrity exceptions to track from this snapshot.

Report ends. No state writes, no task updates, no dispatch initiated. Live trading, capital movement and publishing remain off.