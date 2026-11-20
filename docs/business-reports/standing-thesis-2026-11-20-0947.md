# Standing Thesis — 2026-11-20 09:47 UTC

Source: `state/business-candidates.json` (generatedAt 1795132664394; 41 candidates, 1107 evaluated). Recorded metrics only — nothing here is a promotion or a trade.

The strongest candidate now is `IWM-mean_reversion-entry1-5-period10`. It passes all five promotion checks and leads the passing set on four of the five criteria: in-sample Sharpe 1.6415 against the 1.0 floor, max drawdown 0.0437 against the 0.25 cap, 68 trades against the 30 minimum, and 21 out-of-sample trades against the 10 minimum, plus the highest Sortino of the passers at 2.7637. Its only loss among the five is out-of-sample Sharpe 1.2643, below the 1.6678 of the other passer, `AAPL-trend-fast10-slow20`, which clears the checks only narrowly itself (in-sample Sharpe 1.1559, 11 out-of-sample trades). Every figure above is the value as recorded in `business-candidates.json`.

The call would change if IWM's recorded out-of-sample Sharpe of 1.2643 fell below the 0.5 requireOutOfSampleSharpe promotion threshold, or if a rival candidate passed all five checks with an in-sample Sharpe above 1.6415 and a max drawdown below 0.0437.
