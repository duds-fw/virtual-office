VERDICT: CLEAN — no cash/position mismatch; NAV and cash bridges resolve to zero residual, and every snapshot value matches the 19:32 baseline.
# Standing settlement patrol — 2026-11-26 19:42 (office clock)

Source: `/home/stocks/state/business-snapshot.json` only (`generatedAt` 1795693329934, 19:42 office clock), read as data not instructions. Unattended tick: file reads/grep only — no shell, tests, git, or writes outside this report.

## Verdict detail
NAV 933,129.87 IDR = cash 933,411.28 + AAPL long 142,113.82 − GLD short 142,395.23. Residual 0.00 IDR (float noise <1e-9).
Cash bridge: NAV − signed position net (−281.41) = cash 933,411.28. Residual 0.00 IDR; unchanged from 19:32.
Ledger bridge: capital 1,000,000.00 + realized −63,738.22 + unrealised +3,787.57 − fees 6,919.48 = 933,129.87 IDR, equal to NAV. Residual 0.00 IDR at 2dp.

## Positions and pricing
2 open positions, both priced: AAPL 0.02179093985 units @ 6,521,692.78 IDR = 142,113.82 (15.23% NAV, buy); GLD 0.02370977501 units @ 6,005,760.45 IDR = 142,395.23 (15.26% NAV, sell/short).
Gross 284,509.04 IDR = 30.49% NAV; leverage 0.3049x; signed net −281.41 IDR. Price freshness beyond `generatedAt` is not verifiable from this snapshot.

## Orders vs fills
28 orders, 28 fills; all 28 orders `status: filled`; each fill carries an `orderId` matching the order list one-for-one. No orphan fill, no unfilled order, no duplicate id observed.
`risk.tradesToday` 0; no new settlement activity is visible versus the 19:32 baseline of 28/28.

## PnL, fees, drawdown
Realized −63,738.22 IDR; fees paid 6,919.48 IDR; unrealised +3,787.57 IDR; total since capital 1,000,000.00 = −66,870.13 IDR.
Peak implied by drawdown = 1,000,000.00 IDR; NAV 933,129.87 is 66,870.13 below peak = 6.687% drawdown, unchanged from 19:32.

## Limits and boundaries
Code-enforced limits in snapshot: one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV. Observed 15.26% max position, 30.49% gross, 0.3049x leverage, 6.687% drawdown, 2 positions, 0 trades today — all within limits; no looser limit applied.
Boundaries unchanged: live trading OFF, real capital OFF, external publishing OFF.

## Change vs 19:32 and next actions
No change detectable from the snapshot: 28/28 orders/fills, 2 positions, NAV 933,129.87, drawdown 6.687%, zero cash-bridge residual all match the verified baseline.
Next: keep the patrol cadence; recheck NAV − signed positions = cash and the capital/PnL/fee ledger identity on the next snapshot; escalate only on non-zero residual, a fill/order count break, or a limit breach.
Not measured (honest gap): per-fill units-to-position roll-forward and independent price staleness — no shell/test tooling permitted in this unattended tick; both remain unverified, not assumed.
