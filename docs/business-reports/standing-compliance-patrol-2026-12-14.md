# Standing Compliance Patrol — 2026-12-14

Scope: routine compliance patrol against office rules. Sources: `state/business-snapshot.json`, `state/business-market.json`, `node risk-engine.js report`, board state. Simulated capital only; live trading OFF; real capital OFF.

## Boundaries (must hold)
- Live trading OFF / real capital OFF / external publishing OFF: confirmed by office mandate and snapshot (no live broker credentials, no real-money execution). PASS.
- No real-money credentials enabled: no evidence of enablement in business state. PASS.
- Office is an AI research and simulated-trading organization (not licensed broker/adviser/fund manager): no claim to the contrary in reports. PASS.

## Hard limits (risk-engine enforced)
- Max position 20% NAV: largest 15.17% (GLD) — PASS.
- Max gross 100% NAV: 75.27% — PASS.
- Max leverage 2x: 0.758x — PASS.
- Max drawdown 25%: 9.12% — PASS.
- Max daily loss 5%: UNVERIFIABLE from snapshot (no dailyPnlIdr field); tradesToday=0 mitigates but does not prove. NOTE.
- Max open positions 6: 5 — PASS.
- Max trades/day 20: 0 — PASS.
- Max order 20% NAV: no orders today — PASS.

## Strategy/promotion discipline
- 8 promoted strategies; all 5 open positions map to promoted strategy IDs. No order opened without promoted strategy. PASS.
- 17 research, 0 validated, 0 retired. Promotion requires independent validation + simulated trading only — no violation observed.

## Data integrity
- Market gaps: none reported. 50 instruments, no gap flagged. PASS.

## Issue
- Daily-loss (5%) compliance is not machine-verifiable from snapshot (missing dailyPnlIdr). This is a reporting/control gap, not a breach.

## Action
- Track the dailyPnlIdr control gap as a compliance item; require risk-engine/snapshot to emit same-day P&L so the 5% daily-loss limit is auditable. No escalation needed (no breach, tradesToday 0).
