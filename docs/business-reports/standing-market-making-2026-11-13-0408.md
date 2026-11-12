STANDING MARKET-MAKING REPORT — 2026-11-13 04:08

Sources: /home/stocks/state/business-market.json (28 instruments); business-snapshot.json (account, 3 positions, strategy register); business-candidates.json (41 shortlisted, 1107 evaluated); docs/business-reports/exchange/strategies/ (9 records).

1. LIQUIDITY RANKING — PROXY, NOT SPREAD
The data carries NO spread and NO volume/turnover field. business-market.json exposes only
symbol, market, assetClass, currency, bars, from, to, last, ret1d/5d/20d, maxMovePct,
maxMoveAt, maxMoveLimitPct, missingSessions, longestHole, longestFlatRun, ageDays, tradable,
reasons. The only liquidity-shaped quantities are bar density and session continuity, so
this is a density/gap proxy — not a spread measure, and it must not be read as one.
  1. Crypto + perps (BTCUSDT, ETHUSDT, SOLUSDT, BTCUSDT-PERP, ETHUSDT-PERP): 1002 bars,
     missingSessions 0, longestHole 0, longestFlatRun 0. Densest by far.
  2. FX (EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD): 298 bars, missingSessions 6, longestHole 2.
  3. Equities/ETFs/indices (AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM; SPY, QQQ, IWM,
     XLK, XLE, GLD; COMP, NDX): 293 bars, missingSessions 10, longestHole 1.
  4. CL: 106 bars, missingSessions 47 ("30.7% of expected sessions missing") — not tradable.
  5. GC: 0 bars ("no cached series") — not tradable.
26 of 28 instruments are tradable; CL and GC are not.

2. WHERE A TWO-SIDED / MEAN-REVERSION RULE HAS MEASURABLE EDGE
Only where a mean-reversion rule clears out-of-sample validation — exactly two instruments:
  - IWM (ETF) IWM-mean_reversion-entry1-5-period10: held-out sharpe 1.24/22 trades, full
    sharpe 1.66, 67 trades, drawdown 4.37%, hit rate 56.7%, turnoverPct 109.2; promoted (QA pass).
  - JPM (equity) JPM-mean_reversion-entry1-5-period10: held-out sharpe 1.62/14 trades, full
    sharpe 1.01, 64 trades, drawdown 5.21%, hit rate 43.8%, turnoverPct 87.2; promoted (QA pass).
Same rule family (10-bar, 1.5-sigma) on two instruments clearing the five criteria is the
strongest mean-reversion signal the data holds; the order log shows the IWM rule actually
round-tripping (buy 4,896,337.62 -> sell 4,953,427) — a captured two-sided move, not a backtest.
Where it does NOT:
  - The densest instruments (crypto, perps, FX) carry no validated mean-reversion candidate:
    none of the nine strategy records covers them. The rule sits where liquidity is thinner.
  - CL-mean_reversion-entry1-5-period10 measures sharpe 1.10, OOS 1.33, 43 trades — passes the
    numeric criteria, but CL is not tradable (47 missing sessions), so it is excluded.
  - Every other record is "research", demoted by desk-remeasurement for held-out sharpe below
    the 0.5 floor; trend/momentum records (AAPL, GLD, XLE, XOM) are directional, not two-sided.

3. INVENTORY / CONCENTRATION RISK
3 open positions against a 6-position cap: NVDA buy 135,009 IDR (-22,761 unrealised); AAPL buy
140,847 IDR (0); GLD sell 141,401 IDR (+2,469). Two of three are long equities; GLD is the only
short and the only non-equity. Gross 417,258 IDR on NAV 938,406 = 44.5% (cap 100%), leverage
0.44 (cap 2.0): 3 free slots, gross headroom. Per-position cap 20% of NAV (~187,681 IDR), the
largest position (GLD) is 15.1%. The binding risk is direction, not size — another equity long
(AAPL-trend or JPM) pushes the book further net-long and leaves GLD the sole offset. Realised
PnL -36,896 IDR with 4,407 IDR fees paid, so a high-turnover rule (IWM turnoverPct 109.2) pays
that cost twice a cycle.

4. CANDIDATE RULES (0-3)
  C1. IWM-mean_reversion-entry1-5-period10 — two-sided, validated: full-sample sharpe 1.66,
      held-out 1.24, 67 trades, drawdown 4.37%, turnoverPct 109.2. Adds ETF exposure.
  C2. JPM-mean_reversion-entry1-5-period10 — two-sided, validated: full-sample sharpe 1.01,
      held-out 1.62, 64 trades, drawdown 5.21%. Adds a second equity long (2-of-3 already).
  C3. None on the dense instruments: crypto, perps and FX carry no measured candidate.
CL-mean_reversion-entry1-5-period10 is measured but excluded (instrument not tradable).

VERDICT: Two two-sided mean-reversion rules are supported by out-of-sample evidence (IWM, JPM); no spread or volume field exists so liquidity ranked only by a bar-density proxy; the book is net-long equities with 3 slots free, so prefer the ETF rule IWM over a second equity long.
