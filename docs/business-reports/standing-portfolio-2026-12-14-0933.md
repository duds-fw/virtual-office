# Standing Portfolio Patrol — 2026-12-14 09:33 UTC

Scope: routine portfolio patrol (read-only). Sources: `state/business-snapshot.json`, `state/business-market.json` (50 instruments, 0 gaps). Simulated only; live/real capital OFF.

## Capital
- NAV: 908,844.51 IDR | Cash: 1,047,469.32 IDR | Gross: 684,050.38 IDR (75.27% NAV) | Net: -138,624.81 IDR (-15.25%, net short).
- Realised PnL: -83,470.68 IDR | Fees: 11,643.90 IDR | Unrealised (sum): +3,959.09 IDR.
- Drawdown: 9.12% (limit 25%) | Leverage: 0.758x (limit 2x) | Kill switch: OFF | Trades today: 0/20.

## Exposure (5/6 positions, all backed by promoted strategies)
| Symbol | Mkt | Side | Notional (IDR) | %NAV | uPnL (IDR) | Strategy |
|---|---|---|---:|---:|---:|---|
| GLD | etfs | sell | 137,873 | 15.17% | +4,430 | GLD-momentum-lookback30-threshold0 |
| IWM | etfs | buy | 136,345 | 15.00% | -389 | IWM-mean_reversion-entry1-5-period10 |
| MXNUSD | fx | sell | 136,758 | 15.05% | -67 | MXNUSD-momentum-lookback30-threshold0 |
| CAT | equities | sell | 136,706 | 15.04% | -15 | CAT-momentum-lookback40-threshold0 |
| EEM | etfs | buy | 136,368 | 15.00% | 0 | EEM-mean_reversion-entry1-period10 |

Family concentration: ETFs 45.17% (mixed long/short), FX 15.05% (short), Equities 15.04% (short). Even sizing (~15% each); no single-name breach.

## One risk
Gross at 75.27% NAV leaves only ~24.7% headroom before the 100% gross cap (and the 6th slot is the last). A new full-size entry would push gross near/over the cap and concentrate the book further while drawdown is already 9.12% on realised losses (-83,471 IDR) — leaving limited room for adverse moves.

## One opportunity
XMRUSD is the top 1d mover (+8.05%, last 372.08) with a promoted strategy (`XMRUSD-mean_reversion-entry2-period30`) but no open position; momentum is strong short-term (+7.36% 5d) though 20d remains -23.50% — a candidate for the desk to evaluate via the normal risk-checked path (no order without risk-engine approval, within gross/slot headroom).

## One action
Run the desk/risk check on a potential XMRUSD mean-reversion entry sized to respect remaining gross headroom (<25% NAV) and the 6th-position slot; do not place any order unless `node risk-engine.js check` approves and a promoted strategy backs it.

**Verdict: WATCH** — book within limits but gross headroom tight (24.7%) and realised drawdown material; opportunity (XMRUSD) only via risk-approved path.
