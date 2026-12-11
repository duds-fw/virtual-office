# Standing intelligence refresh

- Date: 2026-12-11
- Task: `task_gvpll2` (role: be, phase: Research)
- Source: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json` (read-only facts; snapshot facts extracted by orchestrator, market verified from file)

## Book snapshot
- NAV: 911,274.16 IDR
- Cash: 911,274.16 IDR
- Gross exposure: 273,468.06 IDR (committed notional 279,037.30 IDR)
- Net exposure: 0 IDR (one long, one short, equal notional)
- Open positions: 2
- Realised PnL: -83,470.68 IDR
- Fees paid: 10,824.40 IDR
- Leverage: 0.3062x

## Risk state
- Drawdown: 8.87% (limit 25%)
- Gross exposure: 30.0% of NAV (limit 100%)
- Day-loss %: not separately surfaced; drawdown within limit (no kill-switch trigger observed)
- Trades today: 2 / 20
- Kill switch: off
- Open-position limit: 2 / 6
- Hard limits (code): max position 20% NAV, max gross 100%, max leverage 2x, max drawdown 25%, max daily loss 5%, max open positions 6, max daily trades 20, max order notional 20% NAV, min notional 5,000 IDR

## Positions (open)
| Symbol | Market | Side | Units | Avg price (IDR) | Mark price (IDR) | Value (IDR) | Unrealised PnL (IDR) |
|---|---|---:|---:|---:|---:|---:|---:|
| GLD | etfs | sell | 0.021998207777561337 | 6,468,857.44 | 6,215,689.48 | 136,734.03 | +5,569.24 |
| IWM | etfs | buy | 0.028162170059836403 | 4,855,237.66 | 4,855,237.66 | 136,734.03 | 0.00 |

## Market integrity
- Instruments tracked: 29
- Data-integrity gaps: none (`business-market.json.gaps = []`, no instrument flagged bad/stale/error)
- Market menu size (candidates): 40 evaluated (18 symbols)

## Candidate / strategy signal
- Strategies: 5 promoted, 0 validated, 17 research, 0 retired (22 total)
- Promoted: GLD-momentum-lookback30-threshold0 (GLD/etfs/momentum), IWM-mean_reversion-entry1-5-period10 (IWM/etfs/mean_reversion), AAPL-trend-fast10-slow20 (AAPL/equities/trend), XMRUSD-mean_reversion-entry2-period30 (XMRUSD/crypto/mean_reversion), GLD-momentum-lookback30-threshold0-02 (GLD/etfs/momentum)
- Signal: promoted set spans ETF momentum+mean-reversion, equity trend, crypto mean-reversion. Research backlog 17 with no validated-but-unpromoted items. IWM and GLD carry the live book exposure.

## Desk decisions (latest)
- Decisions recorded: 5 (snapshot)
- Recent: GLD skipped ("already at target", GLD-momentum-lookback30-threshold0); IWM skipped ("already at target", IWM-mean_reversion-entry1-5-period10); AAPL skipped ("no entry signal"); XMRUSD skipped ("no entry signal"); GLD skipped ("already at target", GLD-momentum-lookback30-threshold0-02)
- Refusals: 0
- Last order: ord_mw5whdjb015 IWM sell filled (createdAt 1794025534151) reason "IWM-mean_reversion-entry1-5-period10: target weight changed sign"

## What changed since last report (2026-12-10)
- NAV rose 905,990.95 -> 911,274.16 IDR (+5,283.21); cash/net moved to 911,274.16/0 (was 1,042,013.52 / -136,022.57).
- Open positions 1 -> 2: added IWM long (0.02816217 @ 4,855,237.66 IDR, flat PnL) alongside existing GLD short (now +5,569.24 IDR unrealised).
- Gross exposure 15.01% -> 30.0% of NAV; leverage 0.1501x -> 0.3062x (within limits).
- Trades today 3 -> 2; decisions 4 -> 5; promoted strategies 4 -> 5 (added GLD-momentum-lookback30-threshold0-02).
- Drawdown eased 9.40% -> 8.87%; realised PnL unchanged (-83,470.68 IDR); fees +286.03 IDR to 10,824.40.
- No new data gaps, no refusals, no kill switch.

## Issues / alerts
- No data-integrity gaps, no kill switch, no refusals. Drawdown elevated but within 25% limit; realised PnL negative (-83,470.68 IDR) — monitor. Gross exposure doubled vs yesterday but remains well under 100% cap.

## Recommended next action
- Continue standing data-integrity and risk patrols; no promotion or risk-limit change warranted from this refresh (research-only).
