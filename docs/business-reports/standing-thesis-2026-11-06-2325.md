# Standing Thesis — 2026-11-06 23:25
Universe: 1107 evaluated; menuSize 41; 40 candidates reported. Criteria: Sharpe>=1, maxDD<=25%, trades>=30, OOS Sharpe>=0.5, OOS trades>=10.

Quality: 4/40 pass all gates (10%); 36 fail at least one gate.

Scoring: gate pass (all 5 checks true) first, then in-sample Sharpe descending.

Ranking:
1. IWM mean_reversion entry1.5/period10 — Sh 1.599, OOS Sh 1.303, DD 4.37%, ret 19.14%, PF 7.30
2. GLD momentum lookback30/th0 — Sh 1.190, OOS Sh 0.738, DD 13.87%, ret 38.93%, PF 6.47
3. JPM mean_reversion entry1.5/period10 — Sh 1.011, OOS Sh 1.632, DD 5.21%, ret 11.07%, PF 5.54
4. JPM mean_reversion entry1/period30 — Sh 1.010, OOS Sh 1.663, DD 8.88%, ret 16.63%, PF 3.77

Conclusion: IWM is lead candidate by in-sample Sharpe; JPM variants show stronger OOS confirmation; GLD offers highest return but weakest OOS robustness.
