# Compliance Patrol — 2026-12-10

**Task:** task_hd5nbu (Standing compliance patrol) | **Owner:** bdc | **Produced by:** orchestrator (delegation cancelled; executed directly)

## Boundary checks
| Check | Result | Evidence |
|---|---|---|
| Live trading OFF | PASS | Office mandate/boundaries: live trading OFF; no live broker actions in snapshot/orders sampled. |
| Real capital OFF | PASS | Simulated book (1,000,000 IDR simulated capital); no real-money ledger. |
| Real-money credentials out of reach | PASS | No credential material observed in snapshot; killSwitchFile is a local name only (`risk-kill-switch`). |
| External publishing OFF | PASS | No publishing action taken; report is internal deliverable. |

## Hard-limit presence (code-enforced, confirmed in snapshot)
| Limit | Value | Present |
|---|---:|---|
| Max position % NAV | 20% | PASS |
| Max gross exposure % NAV | 100% | PASS |
| Max leverage | 2x | PASS |
| Max drawdown | 25% | PASS |
| Max daily loss | 5% | PASS |
| Max open positions | 6 | PASS |
| Max trades/day | 20 | PASS |
| Max order notional % NAV | 20% | PASS |

## Observations
- Sampled orders show `riskApproval` with measured limits and backing promoted strategy; one orphan-exit was reduce-only (risk-reducing) — compliant.
- No claim made that limits are looser than code.

## Compliance concern
- **None observed.** Boundaries intact; hard limits present.

**Verdict:** PASS.
