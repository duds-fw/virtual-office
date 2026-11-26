# Standing Reconciliation — 2026-11-27 02:30

## Verdict
**CLEAR** — Snapshot is internally consistent; NAV identity and capital bridge reconcile exactly; no refusals, kill switch off, no material change vs baseline.

## Snapshot Facts (source: `/home/stocks/state/business-snapshot.json`)
| Field | Value |
|---|---|
| generatedAt | 1795714929991 (+599,995 ms vs baseline 1795714329996) |
| NAV | 933,129.8688008938 IDR |
| Cash | 933,411.2827094197 IDR |
| Net exposure | -281.41390852595214 IDR |
| Gross exposure | 284,509.0441257006 IDR (30.4898% NAV) |
| Leverage | 0.30489758568258585x |
| Drawdown | 6.687013119910623% |
| Realized PnL | -63,738.22499143033 IDR |
| Fees paid | 6,919.480564493683 IDR |
| Orders / Fills | 28 / 28 |
| Positions | 2 (openPositions=2) |
| tradesToday | 0 |
| killSwitch | false |
| Refusal count | 0 (refusals []) |

## Positions
- AAPL equities buy 0.02179093985297899 @ 6,521,692.78 IDR, value 142,113.81510858733, unrealized +1,266.4356006336873
- GLD etfs sell 0.023709775007278763 @ 6,005,760.45 IDR, value 142,395.22901711328, unrealized +2,521.138756183727

## Reconciliation Checks
- **NAV identity**: cash + signed position value = 933,411.2827094197 + (142,113.81510858733 - 142,395.22901711328) = 933,129.8688008937. **Matches NAV** (diff ~0 within float).
- **Capital bridge**: 1,000,000 + realizedPnl - feesPaid + unrealized = 1,000,000 + (-63,738.22499143033) - 6,919.480564493683 + 3,787.5743568174143 = 933,129.8688008934. Unrealized computed from position unrealisedPnlIdr sum (1,266.4356006336873 + 2,521.138756183727). **Matches NAV**.

## Integrity / Missing Fields
- **Settlement/cash integrity issues**: None observed from snapshot; orders/fills counts balanced (28/28), no refusals.
- **opening-cash**: NOT RECONSTRUCTABLE (not present in snapshot).
- **cash-ledger**: NOT RECONSTRUCTABLE (not present in snapshot).
- **peak**: NOT ASSERTED (not present; drawdownPct present but peak value absent).
- **day-loss**: NOT ASSERTED (not present; tradesToday=0, no daily loss field).

## Baseline Comparison (gen 1795714329996)
No material change. NAV 933,129.8688, cash 933,411.2827, net -281.4139, gross 284,509.0441 (30.49%), lev 0.3049x, dd 6.687%, realized -63,738.225, fees 6,919.4806, tradesToday 0, killSwitch false, 28/28 orders/fills, 2 positions, 0 refusals — all unchanged. Only generatedAt advanced by ~600s.
