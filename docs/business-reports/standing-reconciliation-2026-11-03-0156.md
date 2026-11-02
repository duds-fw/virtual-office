# Standing reconciliation — 2026-11-03 01:56 (simulated paper book)

- Cash 698,800 IDR. Position market value (signed): XLE +150,000; XOM +150,000; NVDA +150,000; GLD (short) -150,000 -> net +300,000; gross |exposure| 600,000.
- Reconciliation: 698,800 + 300,000 = 998,800 IDR vs reported NAV 998,800 IDR -> delta 0 IDR. RECONCILES.
- Cross-checks: capital 1,000,000 - fees 1,200 = 998,800; net 300,000 = file net; 600,000 / 998,800 = 0.6007 = file leverage.
- Orders: 4 of 4 status filled, each 150,000 IDR notional, each with exactly one matching fill - XLE buy 0.11804304 units; XOM buy 0.04414085; GLD sell 0.02323170; NVDA buy 0.04038982. No unsettled, partial, duplicated or rejected orders; all risk approvals carried zero warnings.
- P&L / fees: realised P&L 0; unrealised P&L 0 on all four legs; feesPaid 1,200 IDR; drawdown 0.12%.
- Cash drag: 698,800 IDR idle (69.9% of NAV) against gross exposure 60.1% of NAV and net 30.0% of NAV; risk.tradesToday 0, killSwitch false, no limit breaches (maxPosition 20% vs 15.0% used, maxLeverage 2.0).
- Note: all four fills carry currency "USD" while prices/notionals are IDR - labelling inconsistency in the simulated ledger only, no valuation effect.
- Follow-up: CLEAR - no settlement, cash-integrity or order exception found.
