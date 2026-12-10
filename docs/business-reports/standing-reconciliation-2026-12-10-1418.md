# Standing Settlement / Reconciliation Patrol — 2026-12-10 14:18 UTC

**Scope:** routine between-intake settlement & cash-integrity patrol. Source: `/home/stocks/state/business-snapshot.json`.

## Cash & NAV reconciliation
- Cash: **1,042,013.52 IDR**
- Open position (GLD short): notional **136,022.57 IDR** @ 6,481,046.25 (0.020987749 units)
- NAV = cash − short position value = 1,042,013.52 − 136,022.57 = **905,990.95 IDR** ✅ matches reported NAV (905,990.95)
- Gross exposure: **136,022.57 IDR (15.0% NAV)** | Open positions: **1** | Trades today: **3**

## Positions / orders integrity
- Positions: 1 (GLD short, etfs) — priced, unrealised PnL 0 (at entry). No missing fields.
- Recent orders (sampled 10): all `status: filled`, all carry `riskApproval` with measured limits, timestamps and backing strategy (or documented reduce-only orphan exit). No pending/unknown/stuck orders observed.
- Refusals: **none**. Kill switch: **OFF**.

## Mismatches / anomalies
- Cash/position/NAV mismatch: **none**.
- Settlement anomaly (missing fill, notional mismatch, orphan position without order): **none detected**.

## Verdict
**CLEAR (one-line).** Cash, position value and NAV reconcile exactly; no settlement or position mismatch detected.
