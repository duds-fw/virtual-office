# Standing settlement reconciliation — 2026-11-27 00:00

VERDICT: CLEAR — no cash or position mismatches detected.

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-27).

- **NAV**: `cash (933,411.2827094197) + net (−281.41390852595214) = nav (933,129.8688008938)` — difference 1e-13 IDR, within floating-point tolerance.
- **Positions**: AAPL buy 0.02179093985297899 @ 6,521,692.78 IDR (value 142,113.81510858733) and GLD sell 0.023709775007278763 @ 6,005,760.45 IDR (value 142,395.22901711328). Gross 284,509.0441257006 ÷ NAV = 0.304898x leverage — all within risk limits.
- **Orders ↔ fills**: 28 orders, all `filled`; 28 fills, 1:1 matched. Every fill's `at` equals its order's `createdAt`; no orphan orders or unmatched fills.
- **Fees**: `feesPaid (6,919.480564493683)` = exactly 20.0000 bps of total traded notional (3,459,740.282246842 IDR); check passes to 1e-12 IDR.
- **Loss bridge**: 1,000,000 − 63,738.22499143033 (realised P&L) − 6,919.480564493683 (fees) + 3,787.5743568174 (unrealised P&L) = 933,129.8688008934 vs stated NAV 933,129.8688008938 (Δ 4e-10 IDR).

No mismatches found in NAV, position valuation, order‑fill matching, fee rate, or loss bridge. The book is internally consistent.

Report generated: 2026-11-27