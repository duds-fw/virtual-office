# Standing Compliance Patrol — 2026-12-11 05:10

Scope: routine compliance patrol (business-snapshot.json only). No shell commands run. Simulated capital only.

## Orders / refusals worth noting
- Refusals: 0 (refusalCount 0). No blocked/rejected orders.
- Order statuses: 30 filled, 0 rejected/pending.
- Active decisions (4): GLD-momentum-lookback30-threshold0 skipped (already at target); IWM-mean_reversion-entry1-5-period10 skipped (no entry signal); AAPL-trend-fast10-slow20 skipped (no entry signal); XMRUSD-mean_reversion-entry2-period30 skipped (no entry signal). No unbacked risk opened.
- Recent fills include prior orphan-exit risk-reducing closes (GLD buy / NVDA sell, "strategy not promoted") — compliant (risk-reducing orders never blocked; non-promoted strategies must not hold risk).

## Boundary check
- Simulated-only: YES (no live trading, no real capital, no real-money credentials, no external publishing).
- Limits respected: NAV 905,991 IDR; gross 136,023 IDR (15.0% of 100%); single-name GLD 15.01% of 20%; leverage 0.1501x of 2x; drawdown 9.40% of 25%; day loss 0% of 5%; trades today 0/20; open positions 1/6; kill switch off.

**Verdict:** CLEAR — no refusals, no boundary/limit breach, no unbacked exposure.
