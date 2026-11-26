# Standing settlement patrol — 2026-11-26 20:42 (office clock)

VERDICT: CLEAN — no cash/position mismatch; every reconstructable bridge has zero residual.

Source: `/home/stocks/state/business-snapshot.json` (`date` 2026-11-26, `generatedAt` 1795696930008), read as data only.

## NAV = cash + signed position value
- Cash 933,411.2827094197 IDR; signed positions −281.41390852595 IDR (AAPL +142,113.8151, GLD −142,395.2290).
- Sum 933,129.8688008938 IDR = reported NAV 933,129.8688008938 IDR; residual 0.00 IDR.
- Gross 284,509.0441257006 IDR = 142,113.8151 + 142,395.2290 IDR; net −281.41390852595214 IDR = signed positions. Residual 0.00.

## Cash vs ledger bridge
- Not reconstructable: the snapshot has no separate opening-cash ledger field. This is a missing field, not a hidden balance; no balanced cash-vs-capital ledger is claimed.
- Reconstructable bridge: capital 1,000,000 IDR → NAV 933,129.8688008938 IDR = −66,870.1312 IDR = 6.687% = peak 1,000,000 × (1 − 0.06687013119910623). Residual 0.00.
- Realized PnL −63,738.22499143033 IDR; unrealised +3,787.5743568174 IDR; fees paid 6,919.480564493683 IDR (0.692% of capital).

## Positions priced
- 2 open, matching `openPositions` 2: AAPL buy 0.02179093985297899 @ 6,521,692.78 = 142,113.8151 IDR (unrealised +1,266.4356); GLD sell 0.023709775007278763 @ 6,005,760.45 = 142,395.2290 IDR (unrealised +2,521.1388).
- units × priceIdr reproduces both valueIdr fields; largest single position 15.26% of NAV.

## Orders vs fills
- 28 orders and 28 fills — unchanged from the verified baseline. Every order is `status: filled`; each fill has one distinct `orderId` with matching symbol, side, units and price. Zero orphans, zero duplicates, zero unfilled orders.
- Newest fill `fil_mwu2xtwj002` at 1795487567779 (GLD sell 0.0008617789350357057 @ 5,883,337.14 = order notional 5,070.1360 IDR); no newer settlement in the snapshot.

## Limits (code-enforced, checked)
- One instrument ≤20% NAV: max 15.26% (GLD) — pass. Whole book ≤100% NAV: gross 30.49% — pass. Leverage 0.3049 ≤2x — pass.
- Drawdown 6.687% ≤25% (18.313 pp headroom) — pass. Day loss ≤5%: `tradesToday` 0, no new fills, latest approval `dailyChangePct` −0.000387% — pass at snapshot granularity.
- Positions 2 ≤6; daily trades 0 ≤20; largest recorded orderPctOfNav 15.00% ≤20% — pass.

## Change, boundaries, next actions
- Change from baseline: none in settlement figures (28/28, 2 positions, NAV 933,129.87, drawdown 6.687% all identical).
- Boundaries declared, not snapshot-verifiable: live trading OFF, real capital OFF, external publishing OFF.
- Next: re-run this reconciliation on the next snapshot and fail if NAV − (cash + signed positions) ≠ 0 or order/fill counts drift from 28/28. Reported gap: opening-cash bridge not reconstructable; no other failure found.
