# Standing compliance patrol — 2026-11-26 19:42 (office clock)
Verdict: NOT CLEAN — hard limits and boundaries hold, but the 19:32 proof gap is unchanged.

## Evidence
- Source: `/home/stocks/state/business-snapshot.json` only (date 2026-11-26, generatedAt 1795693329934). DATA only; no code, history, or external state consulted.
- Boundaries reaffirmed: live trading OFF; real capital OFF; external publishing OFF. Not a licensed broker or adviser.

## Orders and refusals
- 28 orders total, all `filled`; every order carries `riskApproval`. 0 refusals (`refusals: []`).
- 0 orders today: newest `createdAt` is 1795487567779 (23 Nov), and `risk.tradesToday` / latest measured `tradesToday` are 0; ceiling is 20 trades/day.
- Notable fill: `ord_mwu2xtwj001` GLD sell (0.55% NAV) — risk-opening, filled, with on-order promotion proof (`GLD-momentum-lookback30-threshold0`).
- Four older "orphan exit" fills for unpromoted strategies (IWM, XOM, GLD, NVDA) were reductions and all filled; no refusal or block.
- Risk-reducing orders: 11 `reduceOnly` exits, all filled; none blocked. 17 orders were risk-opening.

## Hard limits (code-enforced, no looser reading)
- One instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV.
- Observed: AAPL 15.2% NAV, GLD 15.3% NAV, gross 30.5% NAV, leverage 0.305x, drawdown 6.69%, positions 2, tradesToday 0. No breach visible.
- Day-loss check: `net` is -281 IDR (~0.03% of 933,130 NAV); snapshot has no daily-loss field showing a 5% breach. Cumulative realised P&L is not a daily-loss measure.

## Promotion gate and backed positions
- Both open positions map to promoted strategies: AAPL long to `AAPL-trend-fast10-slow20`, GLD short to `GLD-momentum-lookback30-threshold0` (both `status: promoted`).
- UNCHANGED from 19:32: 16 of 17 risk-opening orders still lack on-order promotion proof; all 11 `reduceOnly` exits still omit `orderPctOfNav`. Only 2 orders carry on-order `backingStrategy`.
- Failure: evidence/documentation gap persists; snapshot shows no repair. It is not a hard-limit breach, not a refused order, and not evidence of an unbacked current position.

## Bottom line
- Hard-limit and boundary posture: pass. Promotion-proof completeness: fail (unchanged).
