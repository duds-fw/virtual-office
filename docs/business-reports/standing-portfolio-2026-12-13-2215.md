# Standing portfolio patrol — 2026-12-13 22:15 UTC

Sources: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json` (50 instruments, 0 gaps).

## Capital
- Simulated NAV: 908,844.51 IDR (start 1,000,000 IDR; -9.12% from peak, within 25% drawdown limit).
- Cash: 1,047,469.32 IDR | Gross exposure: 684,050.38 IDR (75.3% of NAV) | Net: -138,624.81 IDR (slightly net short).
- Realised PnL: -83,470.68 IDR | Fees: 11,643.90 IDR | Leverage: 0.758x (limit 2x). Kill switch: off.

## Exposure (5 open positions, all ~15% NAV each)
| Symbol | Market | Side | Value (IDR) | Unrealised PnL (IDR) |
|---|---|---:|---:|---:|
| GLD | etfs | sell | 137,873 | +4,430 |
| IWM | etfs | buy | 136,345 | -389 |
| MXNUSD | fx | sell | 136,758 | -67 |
| CAT | equities | sell | 136,706 | -15 |
| EEM | etfs | buy | 136,368 | 0 |

Concentration: 3/5 positions are ETFs (GLD, IWM, EEM) plus 1 equity (CAT) and 1 FX (MXNUSD). No single name exceeds the 20% NAV limit; gross 75.3% is under the 100% cap.

## One risk
Drawdown is 9.1% with realised PnL negative (-83,471 IDR) and the book net-short (-138,625 IDR) while several promoted momentum names (AAPL, XMRUSD) show no entry signal. The risk is drift: paying fees on churned positions (fees 11,644 IDR) without a confirmed edge, which erodes NAV toward the 25% drawdown limit if losses compound.

## One opportunity
8 strategies are promoted but 0 validated and 17 remain in research; recent desk decisions are all "skipped (already at target / no entry signal)". The opportunity is to move the best research candidate through independent validation (strategy.js evaluate/promote) so the desk has a validated, evidence-backed rule to trade rather than holding a static, fee-draining book.

## One action
Ask the quant researcher to pick the top 1 research candidate by measured edge (from `/home/stocks/state/business-candidates.json`) and produce a validation verdict file under `docs/business-reports/exchange/verdicts/` so the desk can promote on evidence or retire it — before any new risk is opened.
