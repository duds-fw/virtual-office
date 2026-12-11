# Standing Portfolio Patrol — 2026-12-12 04:31

**Task:** task_588df8 (Standing portfolio patrol) | **Owner:** po (Head of Portfolio Strategy)
**Produced by:** orchestrator (direct; the delegation budget for this tick was spent on the risk, compliance and data-integrity lanes)
**State read:** `/home/stocks/state` — the office's live state, named by `site.json` `stateDir` and by the running service. Every figure below is read from that directory, not from a scratch state.
**Business date:** 2026-12-12 (office clock, Asia/Jakarta). **Snapshot generated:** 2026-12-11T21:23:54.868Z.
**Capital:** 1,000,000 IDR, SIMULATED. This office is not a licensed broker, investment adviser or fund manager.

## 1. The book

| Metric | Value | Limit | Status |
|---|---:|---:|---|
| NAV | 911,274.16 IDR | — | — |
| Cash | 911,274.16 IDR | — | — |
| Gross exposure | 273,468.06 IDR (30.01% of NAV) | 100% | OK |
| Net exposure | 0.00 IDR | — | offsetting pair |
| Leverage | 0.306x | 2x | OK |
| Drawdown | 8.87% (peak 1,000,000) | 25% | OK |
| Open positions | 2 | 6 | OK |
| Realised P&L | −83,470.68 IDR | — | carried |
| Fees paid | 10,824.40 IDR | — | carried |

## 2. Positions and their strategy

| Position | Side | Units | Entry (IDR) | Mark (IDR) | Value (IDR) | % of NAV | Unrealised | Strategy standing behind it |
|---|---|---:|---:|---:|---:|---:|---:|---|
| GLD | sell (short) | 0.021998208 | 6,468,857.44 | 6,215,689.48 | 136,734.03 | 15.00% | +5,569.24 | `GLD-momentum-lookback30-threshold0` (target weight −1.00) |
| IWM | buy (long) | 0.028162170 | 4,855,237.66 | 4,855,237.66 | 136,734.03 | 15.00% | 0.00 | `IWM-mean_reversion-entry1-5-period10` (target weight +1.00) |

Both positions are 15.00% of NAV, inside the 20% single-instrument cap. The desk targets 15% (`business-config.js` `trading.positionPct`), and the risk engine's 20% cap is the backstop that has never had to fire.

**IWM carries no mark-to-market yet.** Its mark equals its fill price because it was entered on the last fill at the price the feed was then showing; it has not been re-marked against a later session.

## 3. Which promoted rules the book actually represents

Five rules are promoted. The book represents **two of them**:

| Promoted rule | Symbol | In the book? | Desk decision today |
|---|---|---|---|
| `GLD-momentum-lookback30-threshold0` | GLD | Yes — short 15% | skipped, "already at target" |
| `GLD-momentum-lookback30-threshold0-02` | GLD | **No — same symbol, no separate position** | skipped, "already at target" |
| `IWM-mean_reversion-entry1-5-period10` | IWM | Yes — long 15% | skipped, "already at target" |
| `AAPL-trend-fast10-slow20` | AAPL | No | skipped, "no entry signal" |
| `XMRUSD-mean_reversion-entry2-period30` | XMRUSD | No | skipped, "no entry signal" |

## 4. Finding — two promoted rules on one instrument, one position

`business-desk.js` `trade()` keeps **one position per symbol**. Each rule computes its own target weight and then takes the *difference from the current position*, so a second rule on the same symbol is measured against the first rule's position rather than added to it.

The two GLD rules differ only in threshold (0 and 0.02) and the momentum rule returns `+1` when `ret > threshold`, `−1` when `ret < −threshold`, `0` otherwise. The two therefore **disagree whenever the 30-bar return lands in (−0.02, +0.02]**: one wants a position, the other wants to be flat.

Measured on the cached GLD series (313 bars, 2025-09-15 → 2026-12-10): **16 of 283 evaluated bars (5.7%)** fall in that band.

What the desk does in that band, in order:
1. `threshold0` (evaluated first) wants +1. Against the current short this is a 30% swing: it closes the short and opens a +15% long.
2. `threshold0-02` (evaluated last) wants 0. Against that new long it closes it again.

Result: **two to three orders, a full round trip of roughly 273,000 IDR of notional, about 547 IDR of fees, and the day ends flat** — the two rules cancel each other and the office pays for the privilege. On the 16 band days in the cached series that is roughly 8,750 IDR of fees for no position, against 10,824.40 IDR of fees actually paid so far.

**This has not yet fired.** The GLD orders on record are all single-rule sign flips of `threshold0` ("target weight changed sign" followed by "target weight −1.00"), which is the rule doing its job. `threshold0-02` was only promoted on this cycle (2026-12-11T21:23:54Z). The finding is forward-looking, and it is the concrete form of the registry-hygiene item the office has been carrying since 2026-12-11.

**No risk limit is breached by this path.** One position per symbol means the desk can hold at most 15% on an instrument, and the second rule can never push it past the 20% cap. The cost is churn and fees, not exposure.

## 5. Other findings

1. **The book is offset, not flat.** Gross 30.01%, net 0.00%. A reader looking only at "net" would think the office holds nothing. Both the gross and the net line belong in every portfolio summary.
2. **Realised loss dominates the account.** −83,470.68 IDR realised against +5,569.24 unrealised. The book is down 8.87% and the loss is historic, not mark-to-market.
3. **No position is held by a rule that is not promoted.** Every open leg names a promoted rule in its order reason.

## 6. Recommendation

Hold the book. Report the churn mechanism as a **registry-hygiene defect with a measured cost**, not as a risk breach. The owner-facing choice — retire one of the two overlapping GLD rules, or make the desk aggregate rules per symbol — is a different business outcome from either, so it belongs to the owner; until then, the office should measure the band-hit rate and the fees it costs.
