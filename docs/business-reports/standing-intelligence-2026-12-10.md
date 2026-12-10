# Standing intelligence refresh

- Date: 2026-12-10
- Task: `task_9vajvk` (role: be, phase: Research)
- Source: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json`, `/home/stocks/state/business-candidates.json` (read-only facts)

## Book snapshot
- NAV: 905,990.95 IDR
- Cash: 1,042,013.52 IDR
- Gross exposure: 136,022.57 IDR (committed notional 136,022.57 IDR)
- Net exposure: -136,022.57 IDR (net short)
- Open positions: 1
- Realised PnL: -83,470.68 IDR
- Fees paid: 10,538.37 IDR
- Leverage: 0.1501x

## Risk state
- Drawdown: 9.40% (limit 25%)
- Gross exposure: 15.01% of NAV (limit 100%)
- Day loss: not found as explicit pct field; drawdown within limit (no kill-switch trigger observed)
- Trades today: 3 / 20
- Kill switch: off
- Open-position limit: 1 / 6
- Hard limits (code): max position 20% NAV, max gross 100%, max leverage 2x, max drawdown 25%, max daily loss 5%, max open positions 6, max daily trades 20, max order notional 20% NAV, min notional 5,000 IDR

## Positions (open)
| Symbol | Market | Side | Units | Avg price (IDR) | Mark price (IDR) | Value (IDR) | Unrealised PnL (IDR) |
|---|---|---:|---:|---:|---:|---:|---:|
| GLD | etfs | sell | 0.02098774909824573 | 6,481,046.25 | 6,481,046.25 | 136,022.57 | 0 |

## Market integrity
- Instruments tracked: 29
- Data-integrity gaps: none (`business-market.json.gaps = null`, no instrument flagged bad/stale/error)
- Market menu size (candidates): 40 evaluated

## Candidate / strategy signal
- Strategies: 4 promoted, 0 validated, 18 research, 0 retired (22 total)
- Promoted: GLD 30-bar momentum; IWM 10-bar mean reversion 1.5 sigma; AAPL 10/20 trend; XMRUSD mean_reversion period30 entry2
- Candidates: 40 evaluated (`candidates_count=40`); sample symbols present: AAPL, XMRUSD, IWM. No edge/score fields surfaced in top-level sample (not found in sampled records).
- Signal: promoted set is concentrated (1 ETF momentum, 1 ETF mean-reversion, 1 equity trend, 1 crypto mean-reversion); research backlog remains large (18) with no validated-but-unpromoted items.

## Desk decisions (latest)
- Decisions recorded: 4 (snapshot)
- Recent: IWM skipped ("no entry signal"); AAPL skipped ("no entry signal"); XMRUSD skipped ("no entry signal"); (4th not surfaced in last-3 slice)
- Refusals: 0
- Last order: ord_mw4fm4yh011 IWM buy filled (2026-12-07T00:00? epoch ms 1793936736665) reason "IWM-mean_reversion-entry1-5-period10: target weight 1.00"

## Issues / alerts
- No data-integrity gaps, no kill switch, no refusals. Drawdown elevated (9.4%) but within 25% limit; realised PnL negative (-83,470.68 IDR) — monitor against daily-loss/drawdown limits.
- Candidate records lack visible edge/score in sampled view; not treated as a gap (field presence not confirmed).

## Recommended next action
- Continue standing data-integrity and risk patrols; no promotion or risk-limit change warranted from this refresh (research-only).
