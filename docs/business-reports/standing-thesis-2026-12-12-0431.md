# Standing Thesis Refresh — 2026-12-12 04:31

**Task:** task_ssqjwk (Standing thesis refresh) | **Owner:** aie (Model Research — AI Research Engineering)
**Produced by:** orchestrator (direct; the delegation budget for this tick was spent on the risk, compliance and data-integrity lanes)
**State read:** `/home/stocks/state` — the office's live state, named by `site.json` `stateDir` and by the running service. Every figure below is read from that directory, not from a scratch state.
**Business date:** 2026-12-12 (office clock, Asia/Jakarta). **Snapshot generated:** 2026-12-11T21:23:54.868Z
**Capital:** 1,000,000 IDR, SIMULATED. This office is not a licensed broker, investment adviser or fund manager.

## 1. The promoted set — five rules, two of them in the book

| Rule | Symbol | Type / parameters | Current weight | In the book? | Measured (sharpe / held-out / trades / DD) |
|---|---|---|---|---|---|
| `GLD-momentum-lookback30-threshold0` | GLD | momentum, lookback 30, threshold 0 | −1.00 (short) | Yes — short 15% of NAV | 1.28 / 1.01 / 102 / 13.9% |
| `GLD-momentum-lookback30-threshold0-02` | GLD | momentum, lookback 30, threshold 0.02 | −1.00 (short) | **No separate position** | 1.24 / 0.76 / 98 / 13.9% |
| `IWM-mean_reversion-entry1-5-period10` | IWM | mean_reversion, period 10, entry 1.5 | +1.00 (long) | Yes — long 15% of NAV | 1.48 / 0.69 / 70 / 4.4% |
| `AAPL-trend-fast10-slow20` | AAPL | trend, fast 10, slow 20 | 0 (no signal) | No | 1.04 / 1.29 / 43 / 12.4% |
| `XMRUSD-mean_reversion-entry2-period30` | XMRUSD | mean_reversion, period 30, entry 2 | 0 (no signal) | No | 1.09 / 1.18 / 84 / **23.58%** |

All five are re-measured on the same cycle (2026-12-11T21:23:54Z) against the current bars: 313 bars (2025-09-15 → 2026-12-10) for the US names, 739 bars (2024-12-02 → 2026-12-10) for XMRUSD.

## 2. What the desk decided today

| Rule | Symbol | Action | Reason |
|---|---|---|---|
| `GLD-momentum-lookback30-threshold0` | GLD | skipped | already at target |
| `IWM-mean_reversion-entry1-5-period10` | IWM | skipped | already at target |
| `AAPL-trend-fast10-slow20` | AAPL | skipped | no entry signal |
| `XMRUSD-mean_reversion-entry2-period30` | XMRUSD | skipped | no entry signal |
| `GLD-momentum-lookback30-threshold0-02` | GLD | skipped | already at target |

**Five rules evaluated, five skipped, zero orders placed, zero refusals.** The two "no entry signal" decisions are the rule's own signal reading zero; the three "already at target" decisions are the rule's signal matching the position the book already holds. Nothing was blocked — nothing was asked for.

## 3. The candidate set

**40 measured candidates. 5 clear all five promotion criteria** (sharpe ≥ 1, held-out sharpe ≥ 0.5, trades ≥ 30, held-out trades ≥ 10, max drawdown ≤ 25%) — and **all five are already promoted**. No research candidate displaces a live rule today, and nothing is waiting for validation.

**The strongest candidate on risk-adjusted terms is `IWM-mean_reversion-entry1-5-period10`** (sharpe 1.48, held-out 0.69, DD 4.4%, 70 trades / 21 held-out). It is promoted and live on IWM, so it confirms the current book rather than displacing it.

**The one with almost no headroom is `XMRUSD-mean_reversion-entry2-period30`**: max drawdown **23.58% against a 25% ceiling — 1.42 points of headroom.** It is the rule nearest to failing revalidation, and it was demoted once already for exactly this reason (sharpe fell to 0.93, below the floor of 1) before being re-validated and re-promoted.

## 4. Thesis findings

### 4.1 Two rules, one instrument, one position — the churn mechanism (carried, now quantified)

The office has been carrying "two promoted GLD rules point at the same instrument" as a registry-hygiene item since 2026-12-11. This cycle it can be stated precisely.

The momentum rule (`strategy.js:415-426`) returns `+1` when the 30-bar return is above the threshold, `−1` when it is below the negative threshold, and `0` otherwise. The two GLD rules differ only in threshold — 0 and 0.02 — so **they disagree exactly when the 30-bar return falls in (−0.02, +0.02]**: one wants a position, the other wants to be flat.

`business-desk.js` `trade()` keeps one position per symbol. Each rule computes a target weight and takes the difference from the *current* position, so a second rule on the same symbol is measured against the first rule's position, not added to it. In the disagreement band the desk therefore:

1. closes the short and opens a +15% long (first rule), then
2. closes that long (second rule, target flat),

ending the day flat after two to three orders and a full round trip of roughly 273,000 IDR of notional. Measured on the cached GLD series, **16 of 283 evaluated bars (5.7%)** fall in that band. At 20 bps one way, each round trip costs about **547 IDR** in fees — roughly 8,750 IDR across the 16 band days, against 10,824.40 IDR of fees the office has actually paid.

**Status: not yet fired.** Every GLD order on record is a single-rule sign flip of `threshold0`; `threshold0-02` was only promoted on this cycle. The cost is modelled, not yet incurred.

**No limit is at risk.** One position per symbol caps the desk at 15% on an instrument, below the 20% cap. This is a cost-and-coherence defect, not a risk breach.

### 4.2 The thin-headroom rule

`XMRUSD-mean_reversion-entry2-period30` clears its drawdown ceiling by 1.42 points. Its series is also the most violent in the file (+38.84% over five days, −24.58% over twenty). The rule's own signal is currently zero, so it is not carrying the book — but it is the promoted rule most likely to fail its next re-measurement, and it failed one already.

### 4.3 The long leg has no mark-to-market

`IWM-mean_reversion-entry1-5-period10` is live with a +1.00 target, entered on 2026-12-11 at the then-current mark, so its unrealised P&L is 0.00 by construction. The signal is intact; the measurement is not yet real.

## 5. What would change the call

1. **A held-out sharpe below 0.5, or held-out trades below 10, on any live rule** at the next re-measurement — the rule loses its promoted status and the desk must stop opening risk with it.
2. **XMRUSD's drawdown touching 25%** — the rule is 1.42 points away and would be demoted automatically, closing its position.
3. **The GLD 30-bar return entering (−0.02, +0.02]** — the churn mechanism activates. Watch for two orders on GLD in one run with the book ending flat.
4. **A repaired CL series** — CL is untradable on 30.8% missing sessions; a repaired feed would make `CL-mean_reversion-entry1-period10` (sharpe 1.295, held-out 3.844, DD 9.2%) a candidate with only 7 held-out trades against a floor of 10 — still short of the bar.

## 6. Recommendation

Hold the five promoted rules as they are. Two items need the owner rather than the office: whether to retire one of the two overlapping GLD rules or to change how the desk aggregates rules per symbol (a different business outcome from either, so it is the owner's call), and whether the XMRUSD rule's 1.42-point headroom is an acceptable risk to carry. Until both are answered, keep measuring the GLD band-hit rate and its fee cost each cycle.
