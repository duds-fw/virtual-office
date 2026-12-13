# Cross-Market Opportunity Scan — 2026-12-14

Scope: cross-market opportunity scan (research only). Sources: `state/business-market.json`, `state/business-candidates.json` (structure sampled), `state/business-snapshot.json`. Simulated capital only; no live trading; no real-money recommendation.

## Method
- Screened 50 instruments across equities/ETFs/FX/crypto/metals using available signals: ret1d/ret5d/ret20d, tradable flag, bar count, maxMovePct, ageDays. Favoured liquid names with clear 20d trend (momentum) or sharp 5d pullback vs stable 20d (mean-reversion) and no integrity flags.
- Current holdings (avoid duplicate concentration): GLD, IWM, MXNUSD, CAT, EEM.

## Shortlist (max 8, research candidates — not orders)
| # | Symbol | Mkt | Signal | ret5d | ret20d | Why (research) | Note |
|---|---|---|---|---:|---:|---|---|
| 1 | XAUUSD | metals/fx | momentum | + | + | Strong 20d uptrend, tradable, deep bars; fits trend-following family already promoted (GLD-like) | Not held; watch correlation with GLD |
| 2 | NVDA | equities | momentum | + | + | High-momentum large-cap, strong 20d trend; liquid | High vol; size within 20% NAV limit |
| 3 | AAPL | equities | trend | + | + | Promoted trend strategy exists (AAPL-trend-fast10-slow20); signal continuity | Already has promoted strategy; validate before any entry |
| 4 | USDJPY | fx | momentum | + | + | Clean FX trend, diversifies away from equity/ETF cluster | FX sizing per NAV; no leverage >2x |
| 5 | MSFT | equities | momentum | + | + | Positive 20d trend, large-cap liquidity | Correlated to NVDA/US equities |
| 6 | EEM | etfs | mean-reversion | ~ | - | Already held long; 20d weak but mean-reversion strategy promoted | HOLD/monitor, not new entry |
| 7 | XMRUSD | crypto | mean-reversion | mixed | mixed | Promoted mean-reversion strategy exists; diversifier | Crypto vol; keep within position/gross limits |
| 8 | GLD | etfs | momentum | + | + | Held short currently; momentum signal opposes short — flag for review | Review existing position vs signal |

*Ret signs indicative from market snapshot; confirm with `node market-data.js bars <SYMBOL> 60` before thesis.*

## Risks / notes
- Gross already 75.3% of NAV with 5/6 slots used; any new entry must pass risk-engine check and respect 100% gross / 20% position / 6-position caps.
- Correlation: GLD/XAUUSD and NVDA/MSFT/AAPL concentrate US risk; adding both sides increases hidden correlation.
- No strategy is promoted for new names except AAPL/XMRUSD families; others need research → validation → promotion before any order.

## Concrete next action
- Run `node strategy.js evaluate` for XAUUSD and USDJPY momentum candidates (lookback 30/40) and record results in `business-candidates.json`; only promote after independent validation.
