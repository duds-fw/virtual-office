# Standing portfolio patrol — 2026-11-25 00:32

Start capital 1,000,000 IDR (simulated). Sources: business-snapshot.json (generatedAt 1795566729845), business-market.json (1795566729825).

## Account
- NAV 928,144.25 IDR; cash 933,411.28 IDR.
- Gross 282,488.57 IDR (30.44% NAV); net -5,267.03 IDR; leverage 0.3044x.
- Realised P&L -63,738.22 IDR; fees 6,919.48 IDR; drawdown 7.19% (cap 25%).
- Open positions 2; tradesToday 0; killSwitch false.

## Exposure (valueIdr / NAV)
- Equities: AAPL long 138,610.77 IDR = 14.93% NAV (AAPL-trend-fast10-slow20).
- ETFs: GLD short 143,877.80 IDR = 15.50% NAV (GLD-momentum-lookback30-threshold0).
- IWM, XOM, XLE, CL, XMRUSD flat; no other open positions.

## Risk — strategy-governance integrity (dominant)
- Four research records carry validation.result "pass" alongside nested validation.refused and demotedAt: XLE-trend-fast10-slow20 (OOS Sharpe -0.75 vs floor 0.5; demotedAt 1794261521858), XOM-trend-fast15-slow20 (-0.10 vs 0.5), XOM-trend-fast10-slow40 (0.32 vs 0.5; 24 trades vs floor 30), JPM-mean_reversion-entry1-5-period10 (Sharpe 0.55 vs floor 1).
- XOM-trend-fast15-slow20 is market equities, symbol XOM — not an XLE rule. XLE ids are XLE-trend-fast10-slow20 and XLE-trend-fast10-slow30.
- Promotion caps: Sharpe >=1, OOS Sharpe >=0.5, trades >=30, OOS trades >=10, drawdown <=25%.
- Top-level demotions: [] and refusalCount: 0 (refusals: []) disagree with those nested refusals and demotions.
- Live limits have headroom: GLD 15.50% vs maxPositionPct 20%; gross 30.44% vs 100%; leverage 0.3044x vs 2x; drawdown 7.19% vs 25%.

## Opportunity — research only, not a trade
- IWM-mean_reversion-entry1-5-period10: promoted, validation pass — Sharpe 1.53 (floor 1), OOS 0.81 (floor 0.5), 70 trades (floor 30), 22 OOS (floor 10), drawdown 4.4% (cap 25%). IWM flat; desk decision "skipped: no entry signal". Market IWM +3.56% 1d, -4.06% 20d. Research only; no trade.

## Action inside mandate
- Escalate the four contradictory validation records to desk governance for correction before any promotion-linked sizing; keep killSwitch off and place no order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
