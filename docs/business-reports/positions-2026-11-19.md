# Position & Portfolio Review — 2026-11-19

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795054630664) and the two promoted strategy records under `docs/business-reports/exchange/strategies/`. Simulated book, no real capital. No orders placed, proposed or changed for this review.

## Portfolio context (confirmed from snapshot)

NAV **933,314 IDR** (line 9), gross **280,149 IDR = 30.02% of NAV** (lines 11, 13: leverage 0.30017), **2 open positions** (line 17), drawdown **6.67% against the 25% limit** (line 16 vs `risk.limits.maxDrawdownPct` 0.25, line 974). Cash 653,165 IDR. Realised PnL to date −60,151 IDR, fees 5,797 IDR. The context in the brief is correct as stated; gross is 30.0%, not merely "about 30%".

Limits in force: max position 20% NAV, max open positions 6, max daily loss 5%, kill switch off (lines 968–979). Book sits comfortably inside all of them.

## Open positions

### 1. AAPL — long 0.02179094 units @ 6,429,747.61 IDR

- **Value** 140,110 IDR (15.01% of NAV); **unrealised PnL −737.14 IDR** (−0.53% on the position).
- **Backed strategy: `AAPL-trend-fast10-slow20`** — promoted (snapshot line 1852; record `strategies/AAPL-trend-fast10-slow20.json`, type `trend`, fast 10 / slow 20).
- **Why it is open:** the opening fill is `ord_mwd8hwod005`, reason *"AAPL-trend-fast10-slow20: target weight 1.00"* (line 191) — the 10-bar fast average is above the 20-bar slow average, so the strategy targets a full long weight. Same tick flipped a prior short (`ord_mwd8hwme003`, "target weight changed sign", line 221), so this is a fresh long leg of the same signal. Today's decision record: *"skipped — already at target"* (lines 2100–2103), i.e. the position is exactly where the strategy wants it.
- **Close trigger:** the fast/slow crossover reverses — fast 10 crossing below slow 20 sets target weight to 0 or negative and the desk exits/flips, exactly as the sign-change order above did. Also closed by the orphan path if the strategy is ever demoted (precedent: XOM orphan exit, line 77), or if drawdown reaches the 25% limit.

### 2. IWM — long 0.02848748 units @ 4,915,812.55 IDR

- **Value** 140,039 IDR (15.00% of NAV); **unrealised PnL 0 IDR** (flat — entered at the current mark).
- **Backed strategy: `IWM-mean_reversion-entry1-5-period10`** — promoted (snapshot line 1680; record `strategies/IWM-mean_reversion-entry1-5-period10.json`, type `mean_reversion`, period 10, entry 1.5).
- **Why it is open:** fill `ord_mwlnh9en003`, reason *"IWM-mean_reversion-entry1-5-period10: target weight 1.00"* (line 47), filled yesterday's session at 4,915,812.55 IDR — price was 1.5 deviations below its 10-period mean, so the strategy bought the dislocation. Today's decision: *"skipped — already at target"* (lines 2094–2097).
- **Close trigger:** mean reversion completes — price recovering to the 10-period mean drops the signal below the 1.5 entry threshold and target weight returns to 0, closing the position. Same orphan/demote and drawdown exits apply.

## Findings

- **No orphan position.** Both open positions trace to a fill whose `reason` names a currently promoted strategy (snapshot `status: "promoted"` at lines 1680 and 1852). The risk engine's refusal to open unbacked positions is holding: no position without a promoted strategy was found. Nothing to report loudly.
- The book previously carried an XOM position opened under a since-unpromoted strategy; it was auto-closed by the orphan exit (`ord_mwk6t684001`, line 77). That path works, which is why no orphan exists today.
- Only one strategy file pair matters here: the two promoted strategies named in the brief are exactly the two with `status: "promoted"` in the snapshot — no third promoted strategy, and no promoted strategy without a position.
- Concentration: each position is 15% of NAV, at the observed per-order norm and under the 20% cap; the two positions together are the entire gross exposure.

## What I would watch (no action taken)

AAPL is the only position losing money (−737 IDR) and it is a trend leg, so it is the one whose exit will come from signal reversal rather than time. IWM is flat and waiting on reversion. Neither position, and neither strategy, warrants an order from this review; the desk's own decision loop already reports both as at target.
