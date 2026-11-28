# Standing risk patrol — 2026-11-28

Simulated capital only: no live broker is connected and no real money is at risk.

Sources: `state/business-snapshot.json` (`date` "2026-11-28", `generatedAt` 1795857130338, epoch ms) and `state/business-market.json` (`generatedAt` 1795857130327). Starting capital (`capital.amount`) 1000000 IDR.

## Capital (verbatim from the `account` block)
- NAV: 932849.3623035369 IDR
- Cash: 793161.9487550119 IDR
- Gross: 425052.39025388536 IDR
- Net: 139687.41354852496 IDR
- Leverage: 0.4556495479659008
- Realised P&L: -63738.22499143033 IDR
- Fees paid: 7199.419354821843 IDR
- Drawdown: 0.06715063769646315 (6.72%)
- Open positions: 3

## Positions
- AAPL · equities · buy · 0.02179093985297899 units · value 142400.50673712543 IDR · unrealised +1553.1272291718105 IDR · 142400.50673712543 / 932849.3623035369 = 15.27% of NAV
- GLD · etfs · sell · 0.023709775007278763 units · value 142682.4883526802 IDR · unrealised +2233.879420616803 IDR · 142682.4883526802 / 932849.3623035369 = 15.30% of NAV
- XMRUSD · xmr · buy · 0.018650093294184374 units · value 139969.39516407973 IDR · unrealised 0 IDR · 139969.39516407973 / 932849.3623035369 = 15.00% of NAV
- Check: 142400.50673712543 + 142682.4883526802 + 139969.39516407973 = 425052.39025388536 IDR = `gross`; 425052.39025388536 / 932849.3623035369 = 45.56% of NAV.

## Hard limits, one by one
- Instrument ≤20% of NAV (`maxPositionPct` 0.2): largest position GLD at 15.30% — PASS.
- Whole book ≤100% of NAV (`maxGrossExposurePct` 1): 425052.39025388536 / 932849.3623035369 = 45.56% — PASS.
- Leverage ≤2x (`maxLeverage` 2): 0.4556495479659008 — PASS.
- Drawdown ≤25% (`maxDrawdownPct` 0.25): 0.06715063769646315 (6.72%) — PASS.
- Daily loss ≤5% (`maxDailyLossPct` 0.05): UNVERIFIABLE — the snapshot has no same-day P&L or loss field. `risk` contains only `limits` and `tradesToday`; the `dailyChangePct` values in `orders[].riskApproval.measured` are stamped at each order's own check time (latest -6.083901585441333e-7, `checkedAt` 1795842772063), not the day's book. No figure inferred.
- Open positions ≤6 (`maxOpenPositions` 6): 3 — PASS.
- Trades today ≤20 (`maxDailyTrades` 20): `risk.tradesToday` 1 — PASS.
- Single order ≤20% of NAV (`maxOrderNotionalPct` 0.2): largest is `ord_mwzyf3aa003` at 139969.39516407973 IDR, recorded `orderPctOfNav` 0.15 against NAV 933129.301093865 at check — PASS.

## Desk state
- Kill switch: `risk.killSwitch` false (file `risk-kill-switch`).
- Refusals: `refusalCount` 0, `refusals` [].
- Risk warnings: not present in the snapshot — no top-level `warnings` field; every `orders[].riskApproval.warnings` array in the file is empty.
- Trades today: 1 (`risk.tradesToday`).
- Decisions (5, all `"skipped"`): GLD-momentum-lookback30-threshold0 "already at target"; IWM-mean_reversion-entry1-5-period10 "no entry signal"; AAPL-trend-fast10-slow20 "already at target"; XMRUSD-mean_reversion-entry2-period30 "already at target"; GLD-momentum-lookback30-threshold0-02 "already at target".

## Data integrity
- Market-file verdict: not present in the snapshot — `business-market.json` carries `date`, `generatedAt`, `instruments`, `gaps` and no verdict field; `gaps` is empty.
- NVDA (equities) not tradable: "move of 31.5% on 2026-11-23 is beyond what a stocks can do" (`maxMovePct` 0.31482514140046214 vs `maxMoveLimitPct` 0.3). Not an open position.
- CL (futures) not tradable: "30.8% of expected sessions missing" (`missingSessions` 52). Not an open position.
- GC (futures) not tradable: "no cached series" (`bars` 0). Not an open position.

## Material risk (one)
The 5% daily-loss cap cannot be measured at all, while the desk filled one trade today (`tradesToday` 1: XMRUSD, 139969.39516407973 IDR = 15.00% of NAV) and the market file records XMRUSD `ret1d` -0.10752453176563148 (-10.75%); a 10.75% move on a 15.00%-of-NAV position is 0.10752453176563148 × 0.150045 ≈ 1.61% of NAV, and nothing in the snapshot states whether any of it was booked against the 0.05 limit.

## Concrete action (one)
Have the snapshot writer emit `risk.dailyPnlIdr` (same-day realised plus unrealised P&L) alongside `risk.tradesToday`, so the 0.05 daily-loss test can be computed against NAV 932849.3623035369 instead of being reported UNVERIFIABLE for a second day.
