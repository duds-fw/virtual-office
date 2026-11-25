# Standing portfolio patrol — 2026-11-26 03:22

Sources: `/home/stocks/state/business-snapshot.json` (generated 1795636929887) and
`/home/stocks/state/business-market.json` (generated 1795636929870), both dated 2026-11-26.
Capital is **simulated (paper)**. No order was placed by this patrol.

## Capital (IDR, exactly as in snapshot)

| Metric | Value |
|---|---|
| NAV | 933,396.1854083331 |
| Cash | 933,411.2827094197 |
| Realised P&L | −63,738.22499143033 |
| Fees paid | 6,919.480564493683 |
| Drawdown | 6.66% of NAV |
| Trades today | 0 |

Unrealised on the two open positions (sum): +4,053.890964257 IDR.

## Exposure

Gross 281,307.4552336553 IDR = **30.1% of NAV**; leverage **0.30x**; net positions
−15.097301086614607 IDR (≈0.0% of NAV); **2 open positions** of 6 allowed.

| Position | Side | Units | Value IDR | % NAV | Unrealised IDR |
|---|---|---|---|---|---|
| AAPL (equities) | buy / long | 0.02179093985297899 | 140,646.18 | 15.07% | −201.20 |
| GLD (etfs) | sell / short | 0.023709775007278763 | 140,661.28 | 15.07% | +4,255.09 |

Data note: every equity/ETF series is missing 10 of 302 sessions; NVDA is untradable
(31.5% move on 2026-11-23), CL untradable (30.7% sessions missing), GC has no series.
Both held symbols are tradable, age 2 days.

## Risk

Realised loss of **63,738.22 IDR (−6.4% of the 1,000,000 start)** was produced by
**28 fills and 6,919.48 IDR of fees**, of which **7 were same-strategy sign reversals**
(IWM 2, GLD 2, AAPL 1, XOM 1, XLE 1). The loss came from churn, not from exposure:
gross never exceeded 75.0% of NAV in the order history. Trades today is 0, so the
same pattern can repeat the moment a slot reopens.

## Opportunity

**933,411.28 IDR of cash (100.0% of NAV) is idle** against a 100% book limit and 4 free
position slots. The promoted `XOM-trend-fast10-slow30` (sharpe 1.16, held-out 0.67)
holds nothing, and XOM is tradable at 158.23 with ret20d −12.1%. One standard slot is
15% of NAV ≈ **140,009.43 IDR**, taking gross to ~45%, well inside every limit.

## Action

Desk: adopt a sign-flip guard (no same-strategy sign reversal within one session) before
refilling a slot; then open `XOM-trend-fast10-slow30` at 15% of NAV only on a fresh entry.

Limits are unchanged from `snapshot.risk` and are not loosened here: one instrument 20%
of NAV, book 100% of NAV, leverage 2x, drawdown 25%, day loss 5%, 6 positions, 20 trades/day.
