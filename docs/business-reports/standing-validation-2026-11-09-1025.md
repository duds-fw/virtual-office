# Standing validation — 2026-11-09 10:25

Candidate shortlist: 41 measured candidates (1,107 evaluations); 3 pass all 5 configured gates.

- IWM mean_reversion entry 1.5 period 10: in-sample Sharpe 1.6651, return 20.08%, max DD 4.37%, 67 trades; OOS Sharpe 1.2440, 3.86%, 3.70% DD, 22 trades. Filters: 1.6651>=1, 0.0437<=0.25, 67>=30, 22>=10, 1.2440>=0.5 — PASS.
- AAPL trend fast 10 slow 20: Sharpe 1.0498, 22.67%, 12.37% DD, 40 trades; OOS 1.3073, 7.51%, 4.88% DD, 12 trades. Filters: 1.0498>=1, 0.1237<=0.25, 40>=30, 12>=10, 1.3073>=0.5 — PASS.
- JPM mean_reversion entry 1.5 period 10: Sharpe 1.0108, 11.07%, 5.21% DD, 64 trades; OOS 1.6322, 4.98%, 2.34% DD, 14 trades. Filters: 1.0108>=1, 0.0521<=0.25, 64>=30, 14>=10, 1.6322>=0.5 — PASS.

Verdict: all 3 measured candidates independently satisfy every configured threshold. Caution: out-of-sample samples are 12-22 trades over one 14-month window, so regime coverage is limited. Research-stage only — no promotion claim.