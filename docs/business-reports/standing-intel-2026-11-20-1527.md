# Standing Intelligence Refresh — 2026-11-20 15:27

Sources: `state/business-snapshot.json` (generatedAt `1795159630913`) and `state/business-market.json` (generatedAt `1795159630885`), both dated 2026-11-20. Compared against the 15:17 baseline. All figures below trace to those two files (current values, not supplied figures).

## 1. Account / positions delta
| Metric | 15:17 baseline | Current (source) |
|---|---|---|
| NAV | 931748.83 | 931748.8267951786 |
| Cash | 792789.66 | 792789.663604439 |
| Gross | 418651.63 | 418651.6267074031 |
| Leverage | 0.4493 | 0.4493181152128599 |
| Drawdown | 6.83% | 0.06825117320482142 |
| Fees paid | 6637.67 | 6637.6737125798945 |
| tradesToday | 2 | 2 (`risk.tradesToday`) |
| Kill switch | off | off (`risk.killSwitch: false`) |
| Positions | 3 | 3: AAPL buy, GLD sell, IWM buy — identical |
| Orders / fills | 26 / 26 | 26 / 26 |

No account, position, order or fill value moved. `account` has no `dailyChangePct` field; unrealised P&L is the per-position `unrealisedPnlIdr` (AAPL −1888.2163172140265; GLD 0; IWM 0). Per-order `dailyChangePct` values are not book P&L and are not used here.

## 2. Worst per-instrument returns (market data, not book P&L)
- Worst 1d: **AMZN −3.87%** (`ret1d` −0.038731605288713).
- Worst 20d: **NVDA −31.21%** (`ret20d` −0.31209650817586365).

These are per-instrument market returns; no book P&L is implied.

## 3. Instrument coverage / gaps
28 instruments, 26 tradable. Two untradable: **CL** (`tradable: false`, 112 bars, `missingSessions: 49`, reason "30.4% of expected sessions missing") and **GC** (`tradable: false`, 0 bars, reason "no cached series"). `gaps` is empty (`[]`).

Largest order `ord_mw0eheuq001` notionalIdr 152374.02308076035 ÷ NAV 931748.8267951786 = **16.35%**.

## 4. Verdict
**Only the timestamp advanced.** Every account, position, order, fill, risk and coverage figure matches the 15:17 baseline; nothing material changed.

## Hard limits — UNCHANGED
maxPositionPct 0.2; maxGrossExposurePct 1; maxLeverage 2; maxDrawdownPct 0.25; maxDailyLossPct 0.05; maxOpenPositions 6; maxDailyTrades 20; minNotionalIdr 5000; maxOrderNotionalPct 0.2; killSwitchFile `risk-kill-switch`. No limit loosened.
