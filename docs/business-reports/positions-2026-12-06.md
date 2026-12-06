# Open Positions — 2026-12-06

Source: `/home/stocks/state/business-snapshot.json` (date 2026-12-06). Account NAV 926,880.24 IDR, cash 926,880.24 IDR, gross 278,401.40 IDR, leverage 0.30, open positions 2, unrealised PnL 0 IDR on both.

## GLD (etfs) — short
- Side/size: sell 0.02179925 units @ 6,385,572.37 IDR, value 139,200.70 IDR.
- Why open: desk opened/maintained a short on the `GLD-momentum-lookback30-threshold0` signal (target weight -1.00); last fill `ord_mx9uqtf0007` (filled 2026-12-05, 10:27 WIB) re-established the -1.00 target after a sign flip. Current decision log shows the strategy skipped as "already at target".
- Promoted strategy: `GLD-momentum-lookback30-threshold0` (GLD 30-bar momentum), status `promoted`, promoted 2026-12-06 by quality_assurance; validation passed (sharpe 1.23, held-out 0.74, 101 trades, 30 held-out, drawdown 13.9%).
- Unrealised result: 0 IDR (mark 6,385,572.37 IDR equals avg entry).
- Close when: strategy target weight changes sign (to +1.00), or the strategy is demoted/no longer promoted (would trigger an "orphan exit"), or risk limits (drawdown/leverage) bind.

## XMRUSD (xmr) — long
- Side/size: buy 0.02693059 units @ 5,168,869.67 IDR, value 139,200.70 IDR.
- Why open: desk opened/maintained a long on the `XMRUSD-mean_reversion-entry2-period30` signal (target weight 1.00); last fill `ord_mx9uqthk011` (filled 2026-12-05, 10:27 WIB) re-established the 1.00 target. Current decision log shows the strategy skipped as "already at target".
- Promoted strategy: `XMRUSD-mean_reversion-entry2-period30` (XMRUSD mean reversion, period 30, entry 2), status `promoted`, promoted 2026-12-06 by qa; validation passed (sharpe 1.13, held-out 1.60, 82 trades, 30 held-out, drawdown 23.6%).
- Unrealised result: 0 IDR (mark 5,168,869.67 IDR equals avg entry).
- Close when: strategy target weight changes sign (to -1.00/0), or the strategy is demoted/no longer promoted (would trigger an "orphan exit"), or risk limits (drawdown/leverage) bind.

## Findings
- None: both open positions are backed by currently promoted strategies. No position lacks a promoted strategy behind it.