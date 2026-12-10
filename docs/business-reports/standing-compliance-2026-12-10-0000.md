# Standing compliance patrol — 2026-12-10

- Boundaries confirmed: live trading OFF, real capital OFF, external publishing OFF. No live broker/real-money credentials enabled or referenced.
- Hard limits enforced in code (risk-engine.js): single instrument 20% NAV, book 100%, leverage 2x, drawdown 25%, day loss 5%, max 6 positions, 20 trades/day, order 20% NAV. No claim of looser limits.
- All 4 live strategies are promoted-of-record with held-out evidence; 2 demotions recorded (XMRUSD-mean_reversion-entry2-period30 remeasurement below sharpe 1; GLD-momentum-lookback30-threshold0-02 OOS sharpe 0.36 < 0.5). Demotions reported, not hidden.
- Disclosure intact: simulated capital only; not a licensed broker/adviser/fund manager. Status: COMPLIANT.
