# Standing settlement patrol — 2026-11-26 20:02 (office clock)

VERDICT: CLEAN — cash and positions reconcile with zero residual; no cash/position mismatch found.

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-26, generatedAt 1795694529964), read as DATA only.

## Settlement and cash integrity
- Bridge A, NAV = cash + signed position value: 933,129.87 = 933,411.28 + (−281.41) IDR. Residual ≈ 0.
- Bridge B, cash ledger: cash = capital + realisedPnl − feesPaid + unrealised − net = 1,000,000 − 63,738.22 − 6,919.48 + 3,787.57 − (−281.41) = 933,411.28 IDR. Residual ≈ 0.
- Signed position value = AAPL long +142,113.82 − GLD short 142,395.23 = −281.41 IDR; equals account `net`.
- Gross = 142,113.82 + 142,395.23 = 284,509.04 IDR; leverage = 284,509.04 / 933,129.87 = 0.3049x. Both match account fields.
- No cash/position mismatch: both bridges close to zero residual; no orphan or duplicated balance.

## Positions priced
- AAPL (equities, buy): 0.02179093985297899 units @ 6,521,692.78 IDR = 142,113.82 IDR; unrealised +1,266.44.
- GLD (etfs, sell): 0.023709775007278763 units @ 6,005,760.45 IDR = 142,395.23 IDR; unrealised +2,521.14.
- Both positions carry live prices and valueIdr; 2 open positions, unchanged.

## Orders vs fills
- 28 orders, 28 fills — 1:1. Every fill `orderId` maps to exactly one order; all 28 order statuses are `filled`.
- Fill IDs derive from order IDs; no orphan order, no duplicate fill, no partial/unfilled residue.

## PnL, fees, drawdown
- Realised PnL −63,738.22 IDR; fees paid 6,919.48 IDR; unrealised +3,787.57 IDR; net vs capital −66,870.13 IDR.
- NAV 933,129.87 IDR vs capital 1,000,000 IDR; drawdown 6.687% on peak = 1,000,000 initial capital. Within the 25% limit.

## Limits (code-enforced, unchanged — `risk.limits`)
- One instrument ≤ 20% NAV (largest position 15.26%); whole book ≤ 100% NAV (gross 30.49%); leverage ≤ 2x (0.3049x).
- Drawdown ≤ 25% (6.687%); max day loss ≤ 5%; ≤ 6 positions (2); ≤ 20 trades/day (tradesToday 0); one order ≤ 20% NAV (sampled orderPctOfNav ≤ 0.15).
- No limit breached or loosened; killSwitch false.

## Change vs 19:52 baseline
- Nothing changed from the snapshot: 28 orders / 28 fills, 2 positions, NAV 933,129.87 IDR, drawdown 6.687% — identical to the verified baseline and the CLEAN zero-residual 19:52 patrol.

## Next actions
- None required; continue unattended patrols. Re-run both bridges if NAV, cash, positions, fills or fees move.

## Boundaries
- Live trading OFF; real capital OFF; external publishing OFF. No failures to report.
