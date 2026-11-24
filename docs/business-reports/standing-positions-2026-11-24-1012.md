# Standing execution-book patrol — 2026-11-24 10:12

**Scope.** Standing patrol between scheduled intakes. Sole evidence: `/home/stocks/state/business-snapshot.json` (generatedAt 1795486329789). All figures are simulated IDR. **No live order was placed by this patrol.**

**Account.** NAV 929,954.26; cash 928,351.29; gross 271,052.81; net 1,602.98; leverage 0.29x; realised P&L −63,738.22; fees paid 6,909.34; drawdown 7.0%. Kill switch off; tradesToday 0. Risk headroom is ample against the recorded limits (gross 1.0, leverage 2.0, six open positions, 25% drawdown). Open positions: 2, matching `account.openPositions`.

## Open book (2)

1. **AAPL — equities, long (buy).** 0.02179094 units at 6,256,173.28 IDR; notional 136,327.90 IDR; unrealised −4,519.48 IDR. Backing strategy: **AAPL-trend-fast10-slow20** (trend, fast 10 / slow 20), status `promoted` (promotedAt 1795486329406, validation pass). Entry is order `ord_mwd8hwod005` / fill `fil_mwd8hwod006`, reason "AAPL-trend-fast10-slow20: target weight 1.00".
2. **GLD — ETFs, short (sell).** 0.02284800 units at 5,896,574.81 IDR; notional 134,724.92 IDR; unrealised +5,121.31 IDR. Backing strategy: **GLD-momentum-lookback30-threshold0** (momentum, lookback 30 / threshold 0), status `promoted` (promotedAt 1795154863611, validation pass). Entry is order `ord_mwokutrj005` / fill `fil_mwokutrj006`, reason "GLD-momentum-lookback30-threshold0: target weight -1.00". A second GLD strategy, `GLD-momentum-lookback30-threshold0-02`, is also promoted, but the recorded order names the threshold-0 variant, not `-02`.

## Close decision

**Nothing has changed; no close is warranted.** Both positions sit behind currently promoted, validated strategies and neither is an orphan. The intake decisions record both AAPL and GLD strategies as "skipped — already at target", so no exit signal exists for either holding. The only orphan in the book, IWM under `IWM-mean_reversion-entry1-5-period10`, was already removed by the reduce-only sell `ord_mwq1q9c9009` (fill `fil_mwq1q9c9010`); `demotions` is empty and `refusals` is empty (`refusalCount` 0). The AAPL unrealised loss is not a close trigger on its own: its strategy remains promoted and at target, and no risk limit is breached. A risk-reducing order would never be blocked, but none is indicated. No new position is opened either — XOM and XMRUSD were "skipped: no entry signal", and CL was "refused: data integrity, 30.2% of expected sessions missing" — so a new-position order would have no promoted strategy behind it.

**No live order was placed by this patrol.**
