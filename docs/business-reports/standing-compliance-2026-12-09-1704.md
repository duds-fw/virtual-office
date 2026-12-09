# Standing Compliance Patrol — 2026-12-09 17:04 UTC

Source: `/home/stocks/state/business-snapshot.json` (2026-12-10)

## Scope
Patrol for rule breaches: hard limits, promoted-strategy backing, kill switch, refusal handling, simulated-only boundary.

## Orders / refusals
- Open orders: **0**.
- Fills today: **0** (trades today 0/20).
- Refusals logged: **0** (refusalCount 0).
- Desk decisions: 4 skips (GLD already at target; IWM no entry signal; AAPL already at target; XMRUSD no entry signal). No order attempted, no refusal triggered.

## Limit compliance (all within hard caps)
- Position size: GLD 15.2%, AAPL 15.0% of NAV (cap 20%) — **PASS**.
- Gross exposure: 30.2% (cap 100%) — **PASS**.
- Leverage: 0.30x (cap 2x) — **PASS**.
- Drawdown: 8.93% (cap 25%) — **PASS**.
- Daily loss: 0% (cap 5%) — **PASS**.
- Open positions: 2 (cap 6) — **PASS**.
- Daily trades: 0 (cap 20) — **PASS**.
- Kill switch: off — **PASS**.

## Strategy-backing check
- GLD position backed by promoted `GLD-momentum-lookback30-threshold0` (sharpe 1.24, promoted). **OK.**
- AAPL position backed by promoted `AAPL-trend-fast10-slow20` (sharpe 1.07, promoted). **OK.**
- Note (not a breach): digest reports `XMRUSD-mean_reversion-entry2-period30` and `GLD-momentum-lookback30-threshold0-02` demoted on fresh remeasurement. The -02 variant is a different id than the live GLD backing strategy; no live position is backed by the demoted -02. XMRUSD has no open position. Monitor at next promotion/desk cycle.

## Boundary check
- Simulated capital only. No live broker, no real-money credentials, no external publishing. **PASS.**

## Verdict
**CLEAR.** No order or refusal worth escalation. No limit breach. All open risk is backed by a promoted strategy. Simulated-only boundary intact.
