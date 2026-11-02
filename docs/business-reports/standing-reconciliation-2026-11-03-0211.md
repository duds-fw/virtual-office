# Standing reconciliation — 2026-11-03 02:11 (simulation only)

Cash + positions vs NAV: cash 698,800 + signed positions (XLE +150,000; XOM +150,000; GLD −150,000; NVDA +150,000; net 300,000, gross 600,000) = 998,800 = reported NAV 998,800 → delta 0 IDR, reconciles.
Capital cross-check: capital 1,000,000 − fees 1,200 = 998,800 = NAV ✓ (realised P&L 0).
Leverage: gross 600,000 / NAV 998,800 = 0.6007 (limit 2.0); positions 4 / limit 6.
Orders: 4 desk market orders — XLE buy 150,000; XOM buy 150,000; NVDA buy 150,000; GLD sell 150,000 IDR notional each; all status `filled`. No unsettled, partial, rejected or duplicated orders; 4 fills, 1:1 to orders, no orphan fills.
Risk approvals: all four carry `warnings: []` — no fill executed under a warning; each order 15.0% of NAV (cap 20%), max post-trade gross 60.05% (cap 100%).
P&L: realised 0 IDR; unrealised 0 IDR across all four positions; fees paid 1,200 IDR (4 fills × 300).
Cash drag: idle cash 698,800 = 69.95% of NAV 998,800.
Labelling note (not a valuation error): all 4 fills are stamped `currency: "USD"` while `priceIdr`/`notionalIdr` are IDR-denominated (150,000 IDR each).
Labelling note: `risk.tradesToday` = 0 at snapshot while the four same-day approvals measured tradesToday 0→3 — daily counter not carried forward; ledger-only, no valuation effect.
Simulation only — no live settlement, real capital or broker access implied or recommended.
CLEAR — cash + positions reconcile to NAV (delta 0 IDR); only follow-up is the fill currency label ("USD" on IDR notionals) and the stale `risk.tradesToday` counter.
