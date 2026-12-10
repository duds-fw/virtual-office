# Standing Intelligence Refresh — 2026-12-10 17:09 UTC

**Task:** task_9jqitf (Standing intelligence refresh) | **Owner:** be | **Produced by:** orchestrator (direct; delegation cancelled)

## Market snapshot
- Date: 2026-12-11 (generatedAt 1796922519739). Instruments: 29 tracked, 0 gaps reported.
- Data issue: GC (futures) 0 bars / not tradable (no cached series). CL tradable=false (30.9% expected sessions missing). All others tradable with integrity verdicts.

## Markets that moved most (from cached series)
| Symbol | Market | Last | Ret 1d | Ret 5d | Ret 20d | Note |
|---|---|---:|---:|---:|---:|---|
| XMRUSD | xmr | 356.62 | +2.90% | +27.00% | -28.33% | Largest 5d rebound; volatile 20d drawdown |
| BTCUSDT | crypto | 50,433.05 | +6.56% | +10.84% | -18.64% | Strong 1d/5d bounce off 20d weakness |
| ETHUSDT | crypto | 1,510.15 | +5.67% | +6.77% | -14.07% | Crypto bounce, still negative 20d |
| SOLUSDT | crypto | 62.36 | +4.46% | +8.25% | -14.75% | Broad crypto rebound |
| NVDA | equities | 132.82 | +2.28% | -12.46% | -21.36% | Weak 5d/20d; 1d uptick |
| GLD | etfs | 352.71 | +2.35% | +5.16% | -4.51% | Positive momentum (held short) |
| MSFT | equities | 457.89 | -3.98% | -3.91% | -14.12% | Softest large-cap 1d |

## Standing positions
- 1 open: GLD (etfs) short 0.02098775 @ 6,481,046.25 IDR, value 136,022.57 IDR, unrealised 0. (NAV 905,991 IDR, gross 15.0%, drawdown 9.4%, kill switch OFF, trades today 0/20.)

## Strategy pipeline
| Status | Count | Notes |
|---|---:|---|
| Promoted | 4 | GLD-momentum-lookback30-threshold0; IWM-mean_reversion-entry1-5-period10; AAPL-trend-fast10-slow20; XMRUSD-mean_reversion-entry2-period30 |
| Validated | 0 | — |
| Research | 18 | Candidates under evaluation |
| Retired | 0 | — |

## One thing that changed since last report (2026-12-10)
- Trading day rolled to 2026-12-11 (snapshot generatedAt 1796922519759): trades today reset to 0/20 (was 3/20 yesterday). Market data refreshed (generatedAt 1796922519739) with same instrument set/gaps; notable move is crypto/XMR 1d-5d rebound while 20d remains negative. Promoted set and open position unchanged (GLD short).

## Recommendation
- **Hold.** No promotion without independent validation. Monitor XMR/crypto rebound vs negative 20d for crypto-native line (XMRUSD promoted) and GC/CL data gaps.
