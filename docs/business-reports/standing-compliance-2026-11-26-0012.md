# Standing Compliance Patrol — 2026-11-26 00:12

**Source:** `/home/stocks/state/business-snapshot.json` (date 2026-11-25, generatedAt 1795623129886)

## Book / Trading Mode

- **Simulated/paper book confirmation:** Snapshot strategy notes record `cleared the compliance policy: paper_only, tradable_instrument, validated` (e.g., `GLD-momentum-lookback30-threshold0`, `CL-momentum-lookback60-threshold0`). No explicit live-trading field is present in snapshot; evidence supports paper-only policy.
- **Live trading:** No live-trading enablement signal observed in snapshot; treat as **live trading off / not evidenced as live** based on paper-only policy notes.

## Account & Risk Snapshot

| Metric | Value |
|---|---:|
| NAV | 933,396.19 IDR |
| Cash | 933,411.28 IDR |
| Gross exposure | 281,307.46 IDR |
| Net | -15.10 IDR |
| Leverage | 0.3014x |
| Realized PnL | -63,738.22 IDR |
| Fees paid | 6,919.48 IDR |
| Drawdown | 6.66% |
| Open positions | 2 / max 6 |
| Trades today | 0 / max 20 |
| Kill switch | false |

## Open Positions

| Symbol | Market | Side | Units | Value (IDR) | Unrealised PnL (IDR) |
|---|---|---:|---:|---:|---:|
| AAPL | equities | buy | 0.02179094 | 140,646.18 | -201.20 |
| GLD | etfs | sell | 0.02370978 | 140,661.28 | 4,255.09 |

## Order / Refusal Observations

- **Refusals:** `refusals: []`, `refusalCount: 0`. No refusals to report.
- **Orders reviewed (24 total, all `filled`):** No rejected/blocked orders in snapshot. All `riskApproval.warnings` observed as empty on sampled/recent orders.
- **Most recent order:** `ord_mwu2xtwj001` GLD sell 0.00086178 @ 5,883,337.14 IDR (notional 5,070.14 IDR, 0.545% NAV), status filled, backed by promoted strategy `GLD-momentum-lookback30-threshold0`; post-gross 29.63% NAV, post-leverage 0.2963, tradesToday 0.
- **Orphan exits present:** Several filled sell/buy exits cite non-promoted strategies (e.g., IWM `ord_mwq1q9c9009`, XOM `ord_mwk6t684001`, GLD `ord_mwe95qfj003`, NVDA `ord_mwe95qen001`) with `reduceOnly: true` — compliant risk-reducing behavior.

## Rule / Limit Concerns

- **No active breaches observed.** Leverage 0.3014x < 2.0, drawdown 6.66% < 25%, gross exposure ~30.14% NAV < 100%, open positions 2 < 6, trades today 0 < 20.
- **Watch:** Concentration/gross within limits but monitor promoted-strategy drift; orphan-exit pattern indicates prior strategy demotions were enforced by desk exits.
- **Data caveat:** Snapshot has no explicit `mode/liveTrading` boolean; compliance confirmation relies on policy notes (`paper_only`) within strategy records.