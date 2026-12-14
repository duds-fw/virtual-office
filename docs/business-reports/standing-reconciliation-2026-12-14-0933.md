# Standing Settlement Patrol — 2026-12-14 09:33 UTC

Scope: routine settlement/cash-integrity patrol (read-only). Source: `state/business-snapshot.json`. Simulated only.

## Reconciliation
- NAV identity: cash + net exposure = 1,047,469.32 + (-138,624.81) = 908,844.51 IDR = NAV (908,844.51) — **match (diff 0.00)**.
- Gross exposure: sum(abs(position valueIdr)) = 137,873.08 (GLD) + 136,345.20 (IWM) + 136,758.05 (MXNUSD) + 136,706.46 (CAT) + 136,367.59 (EEM) = 684,050.38 IDR = gross (684,050.38) — **match**.
- Net exposure (signed): -137,873.08 + 136,345.20 - 136,758.05 - 136,706.46 + 136,367.59 = -138,624.81 IDR = net (-138,624.81) — **match**.
- Committed notional: 688,787.13 IDR (>= gross 684,050.38; delta 4,736.75 reflects order sizing/fee rounding) — consistent, no anomaly.
- Leverage: 0.7579x (within 2x limit).

## Cash / positions
- Cash: 1,047,469.32 IDR | NAV: 908,844.51 IDR | Peak: 1,000,000 IDR.
- Realised PnL: -83,470.68 IDR | Fees paid: 11,643.90 IDR | Unrealised PnL (sum): +3,959.09 IDR.
- Open positions: 5 (GLD sell, IWM buy, MXNUSD sell, CAT sell, EEM buy). No open orders. Trades today: 0.

## Mismatches / anomalies
- None. All identities reconcile exactly. No cash or position mismatch detected.

**Verdict: CLEAR** — book reconciles (NAV/cash/gross/net/committed consistent). No mismatch.
