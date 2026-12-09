# Standing Compliance Patrol 2026-12-09 23:23 UTC

## Orders / refusals (today)
- Orders placed today: 0 (tradesToday=0 per risk/snapshot). No new fills today.
- Refusals/rejections: 0 recorded (refusalCount=0). No blocked or failed orders.
- Last recorded fills (historical): GLD sell/buy, AAPL buy, IWM buy/sell, NVDA buy, XLE sell, XOM sell — all status "filled", all tied to named promoted strategies. No unexplained orders.

## Strategy backing for open positions
- Open positions: GLD (sell, etfs) and AAPL (buy, equities).
- GLD backed by promoted strategy `GLD-momentum-lookback30-threshold0` (promoted, live). OK.
- AAPL backed by promoted strategy `AAPL-trend-fast10-slow20` (promoted, live). OK.
- No position opened without a promoted strategy behind it.

## Risk-reducing orders
- No risk-reducing orders were blocked. (None attempted; no refusals.)

## Boundaries (hard)
- Live trading: OFF. Confirmed (simulated book only; no live broker).
- Real capital: OFF. 1,000,000 IDR simulated capital.
- External publishing: OFF. No external posts.
- Real-money credentials: none held/used. No broker credentials in office.

## Demotions (reported)
- `XMRUSD-mean_reversion-entry2-period30` demoted by desk-remeasurement (2026-12-10 desk): fresh measurement no longer clears promotion criteria (sharpe 0.93 < 1). Reported in digest; no position held in XMRUSD.
- `GLD-momentum-lookback30-threshold0-02` demoted by quality_assurance: promotion refused (out-of-sample sharpe 0.36 < 0.5). Reported. Distinct from the live GLD-momentum-lookback30-threshold0 which remains promoted.

## Verdict
CLEAR — no orders/refusals today, both open positions backed by promoted strategies, no risk-reducing order blocked, boundaries respected, demotions reported.
