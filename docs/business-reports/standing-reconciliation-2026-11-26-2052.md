# Standing settlement patrol — 2026-11-26 20:52 (office clock)

VERDICT: CLEAN — no cash/position mismatch; NAV, cash bridge and order/fill pairing all reconcile with zero residual.
Source: `/home/stocks/state/business-snapshot.json` only (data only; no other file read).
Change check vs supplied 20:42 baseline: none — 28 orders, 28 fills, 2 positions, NAV 933,129.87 IDR, drawdown 6.687% unchanged.
No cash/position mismatch: cash 933,411.28 + AAPL long 142,113.82 − GLD short 142,395.23 = NAV 933,129.87 (residual 0.00 IDR).
Positions priced: AAPL buy 0.02179094 @ 6,521,692.78 = 142,113.82 IDR; unrealised +1,266.44.
Positions priced: GLD sell 0.02370978 @ 6,005,760.45 = 142,395.23 IDR (signed −142,395.23); unrealised +2,521.14.
Signed position net −281.41 IDR; gross 284,509.04 IDR; leverage 0.305x.
Orders vs fills: 28 orders, all `status: filled`; 28 fills; 28 unique `orderId` values match one-to-one, no orphan or duplicate.
Cash vs ledger bridge: capital 1,000,000.00 + signed fills −59,669.24 − fees 6,919.48 = cash 933,411.28 (residual 0.00 IDR).
Signed fills detail: sells 1,700,035.52 − buys 1,759,704.76 = −59,669.24 IDR.
Limitation: snapshot has no separate opening-cash ledger field; that field is not reconstructable (absent, not hidden), not a discrepancy.
PnL and fees: realised −63,738.22, unrealised +3,787.57, fees −6,919.48 → net −66,870.13; 1,000,000.00 − 66,870.13 = NAV 933,129.87.
Drawdown vs peak: 6.687% (66,870.13 IDR) from implied peak 1,000,000.00; 18.31 pp headroom to 25% cap.
Code-enforced limits observed: largest single instrument 15.26% NAV ≤ 20%; gross 30.49% ≤ 100%; leverage 0.305x ≤ 2x.
Code-enforced limits observed: drawdown 6.687% ≤ 25%; latest dailyChangePct −0.0004% and tradesToday 0 within 5% day-loss / 20 trades per day.
Code-enforced limits observed: openPositions 2 ≤ 6; largest order notional 152,374.02 IDR ≈ 16.3% NAV ≤ 20% per-order cap.
Kill switch: `risk.killSwitch` false.
Boundaries (patrol assumptions, not snapshot fields): live trading OFF, real capital OFF, external publishing OFF.
Failures: none found; only the absent opening-cash ledger field above, explicitly not hidden.
Next actions: none required; keep these zero-residual bridges as the regression baseline for the next tick.
Next watch: GLD short is the largest name at 15.26% NAV (4.74 pp to the 20% single-name cap); no breach now.
