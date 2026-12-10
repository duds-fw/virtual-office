# Standing Compliance Patrol — 2026-12-10 17:09 UTC

**Task:** task_hdnpcb (Standing compliance patrol) | **Owner:** bdc | **Produced by:** orchestrator (direct; delegation cancelled)

## Boundaries (non-negotiable)
| Boundary | Status | Evidence |
|---|---|---|
| Live trading OFF | OK | Simulated book only; no live broker/real-money execution in snapshot |
| Real capital OFF | OK | Simulated capital 1,000,000 IDR; NAV 905,991 IDR accounting only |
| External publishing OFF | OK | No external publishing actions in state/snapshot |
| Not a licensed broker/adviser/fund manager | OK | AI research & simulated-trading organization framing |

## Hard-limit check (risk-engine.js enforced)
| Limit | Value | Observed | Status |
|---|---:|---:|---|
| Max position % NAV | 20% | GLD 15.0% | OK |
| Max gross exposure % NAV | 100% | 15.0% | OK |
| Max leverage | 2x | 0.15x | OK |
| Max drawdown | 25% | 9.40% | OK |
| Max daily loss | 5% | 0 trades today / no daily loss breach | OK |
| Max open positions | 6 | 1 | OK |
| Max daily trades | 20 | 0 | OK |
| Max order notional % NAV | 20% | last approved orders ≤15% NAV | OK |
| Kill switch | OFF | OFF | OK |

## Order/refusal review
- Recent fills carry `riskApproval` with no warnings; measured pre-trade checks recorded (price source, NAV, drawdown, post-exposure, trade count).
- Risk-reducing exits allowed: orphan XMRUSD exit (ord_mxbb9tmy001) was reduce-only with `strategyId: null` (strategy not promoted) — compliant (risk-reducing order never blocked).
- No order opened risk without a promoted strategy backing it; promoted strategies recorded on opening orders.

## Findings
- **No compliance breaches. No refusals worth escalation.**
- Data note (not a compliance breach): GC (futures) has 0 bars / not tradable — tracked by data-integrity patrol.

## Recommendation
- **Clear.** Hold boundaries and risk-gated execution; keep real-capital/live-trading/publishing OFF.
