# Standing positions — 2026-11-27 12:22

Simulated book; no real money. NAV IDR 933129.8688008938, gross IDR 284509.0441257006, leverage 0.30489758568258585, 2 open positions. Share of NAV below is position value / NAV from this snapshot.

## Open positions

- **AAPL (equities, buy)** — units 0.02179093985297899; value IDR 142113.81510858733; unrealised P&L +IDR 1266.4356006336873; ~15.23% of NAV. Backing strategy `AAPL-trend-fast10-slow20` is promoted; desk decision: skipped, "already at target". **No change — hold.**
- **GLD (etfs, sell)** — units 0.023709775007278763; value IDR 142395.22901711328; unrealised P&L +IDR 2521.138756183727; ~15.26% of NAV. Backing strategy `GLD-momentum-lookback30-threshold0` is promoted; latest sell fill (0.0008617789350357057 units) carries it. Desk decision: skipped, "already at target". **No change — hold.**

## Policy and record

No new order is proposed: no risk-opening order is proposed without a promoted strategy, and risk-reducing exits are never blocked. Snapshot-level refusals are empty (`refusals: []`, `refusalCount: 0`). Historical orphan exits (risk-reducing) are on record for IWM, XOM, GLD and NVDA; none affects the two current positions. Validation records contain `refused` entries for research-stage candidates such as `XOM-trend-fast10-slow30`, `XLE-trend-fast10-slow20` and `XOM-trend-fast15-slow20`; none backs an open position.
