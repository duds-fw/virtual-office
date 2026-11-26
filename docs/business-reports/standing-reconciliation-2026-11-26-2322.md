# Standing settlement patrol — 2026-11-26 23:22 (office clock)

VERDICT: CLEAR — settlement and cash integrity hold; NAV closes to zero residual and no cash/position mismatch is present.
Source: /home/stocks/state/business-snapshot.json (generatedAt 1795706529962; data only). No other file read; no shell, tests or git used.

## Identity and cash
- NAV = cash + signed position value: 933,411.28 + (−281.41) = 933,129.87 IDR; residual 0.00 IDR (exact at full precision).
- Signed position value = AAPL long +142,113.82 − GLD short 142,395.23 = −281.41 IDR, equal to `account.net` (−281.41390852595214).
- Gross = 142,113.82 + 142,395.23 = 284,509.04 IDR = 30.49% NAV (leverage 0.3049). No cash/position mismatch.
- Positions priced: AAPL 0.02179093985297899 buy @ 6,521,692.78 = 142,113.82 IDR, unrealised +1,266.44; GLD 0.023709775007278763 sell @ 6,005,760.45 = 142,395.23 IDR, unrealised +2,521.14. Total unrealised +3,787.57 IDR.
- NAV bridge from snapshot fields: capital 1,000,000 + realised (−63,738.22) − fees (6,919.48) + unrealised (+3,787.57) = 933,129.87 IDR; zero residual.
- Opening-cash / cash-ledger bridge: not reconstructable / not asserted — the snapshot has no opening-cash or cash-ledger field. Cash − capital = −66,588.72 IDR is reported, not explained by an explicit ledger.
- The 4,068.99 IDR cash/capital gap = unrealised (+3,787.57) − signed position value (−281.41) = +4,068.99 IDR: consistent with net open-position entry cash flow, but unconfirmed by any explicit field.

## Orders, fills, PnL, limits
- 28 orders / 28 fills: every order status `filled`, every fill has a matching orderId, symbol, side, units, price and timestamp; no orphan or unfilled order. Position units tie to the net of all fills (AAPL long 0.02179094, GLD short 0.02370978; IWM/XOM/XLE/NVDA flat).
- Fill records label `currency: "USD"` while all prices and notionals are IDR; a labelling inconsistency only — amounts reconcile in IDR.
- Cumulative realised PnL −63,738.22 IDR and fees paid 6,919.48 IDR; both feed the zero-residual NAV bridge above. No daily PnL field: day loss not reconstructable/not asserted (limit 5%; `tradesToday` 0).
- Drawdown 6.687% vs 25% ceiling; gross 30.49% vs 100%; leverage 0.30 vs 2x; largest single position 15.26% vs 20% NAV; 2 open positions vs 6; 0 trades today vs 20; no order breaches the 20% single-order ceiling. Kill switch false. No looser limit is implied.
- Peak-equity / high-water-mark field absent: drawdown is taken from `account.drawdownPct`; the peak path is not reconstructable/not asserted.

## Change and next actions
- No change detected from the snapshot alone: 28 orders, 28 fills, 2 positions, NAV 933,129.87 IDR, drawdown 6.687% and gross 30.49% match the verified 23:12 baseline (CLEAR, zero-residual NAV identity and capital bridge). No prior snapshot was read, so this compares against the stated baseline, not a re-read.
- Next: (1) keep live trading, real capital and external publishing OFF; (2) ask the owning role to add explicit opening-cash, cash-ledger, peak-equity and day-loss fields so those bridges can be asserted rather than inferred; (3) fix the fill currency label; (4) re-run this reconciliation next tick and fail on any nonzero NAV residual or order/fill count drift.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF. This patrol changed no state.
