# Standing portfolio patrol — 2026-11-25 13:02

Source: `state/business-snapshot.json`, `state/business-market.json` (generatedAt 1795611729849 / 1795611729828). Simulated IDR only.

## Book
- Start capital 1,000,000 IDR; NAV 933,396.19 IDR (-66,603.81, -6.66%).
- Cash 933,411.28 IDR; gross 281,307.46 IDR (30.14% of NAV); net -15.10 IDR.
- Realised P&L -63,738.22 IDR; fees paid 6,919.48 IDR; drawdown 6.66%; leverage 0.30; 2 open positions; 0 trades today.

## Exposure — fresh valueIdr / NAV
- Family equities: AAPL long, 140,646.18 IDR = 15.07% of NAV.
- Family etfs: GLD short, 140,661.28 IDR = 15.07% of NAV.
- AAPL 0.02179094 units @ 6,454,342.03 IDR; value 140,646.18; unrealised -201.20 IDR; 15.07% of NAV.
- GLD 0.02370978 units @ 5,932,628.05 IDR; value 140,661.28; unrealised +4,255.09 IDR; 15.07% of NAV.
- Both families together: gross 30.14% of NAV; cash 100.00% of NAV.

## One risk
- Tightest limit: `maxPositionPct` 20% cap vs 15.07% observed per position (AAPL 140,646.18; GLD 140,661.28); 4.93 pp headroom. Other caps unchanged: gross 100% vs 30.14% observed, leverage 2.0 vs 0.30, drawdown 25% vs 6.66%, open positions 6 vs 2, daily trades 20 vs 0, daily loss 5% (no loss recorded). Kill switch off.

## One opportunity — research only, not a trade
- `CL-mean_reversion-entry1-5-period10`: Sharpe 2.36, OOS Sharpe 2.55 on 5 trades; validation fails (22 vs 30 trades floor, 6 vs 10 OOS floor). CL ret1d +1.34%, ret20d +7.67%. CL is non-tradable: 30.7% of expected sessions missing (51 missing). Research only; no order.

## Failures / integrity
- Four strategy records carry `validation.result: "pass"` with nested `validation.refused` and a `demotedAt`: `XLE-trend-fast10-slow20` (OOS -0.97), `XOM-trend-fast15-slow20` (OOS -0.24), `XOM-trend-fast10-slow40` (OOS 0.40, 24 trades), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55, refused 13:02:09.567Z). Prior ticks mislabelled the 0.55 refusal as `AAPL-trend-fast10-slow20` and `XOM-trend-fast15-slow20` as XLE; IDs above are from the snapshot.
- Top-level `demotions: []`, `refusals: []` and `refusalCount: 0` disagree with those four records; one CL decision is also "refused" for data integrity.

## One action inside the mandate
- Log the four inconsistent records for QA reconciliation; leave both positions unchanged and place no order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
