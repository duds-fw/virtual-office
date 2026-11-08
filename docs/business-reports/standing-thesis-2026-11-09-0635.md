# Standing thesis for 2026-11-09 06:35

IWM mean_reversion (entry 1.5, period 10) leads with full-sample Sharpe 1.665, 67 trades, max drawdown 0.0437, and 22 held-out trades.
JPM mean_reversion (entry 1.5, period 10) is the alternate: full-sample Sharpe 1.011 but held-out Sharpe 1.632 on 14 held-out trades.
AAPL trend (fast 10, slow 20) is the third passer with Sharpe 1.050 and 12 held-out trades (held-out Sharpe 1.307, held-out max drawdown 0.0488).
All three clear candidate gates: Sharpe >= 1, max drawdown <= 0.25, trades >= 30, out-of-sample trades >= 10, out-of-sample Sharpe >= 0.5.
IWM leads on full-sample Sharpe and sample size; JPM leads on held-out Sharpe, which is the better durability signal if forward results confirm it.
The key fact that would change this ranking is the held-out Sharpe gap: at IWM's 1.244 held-out Sharpe versus JPM's 1.632, the verdict flips if IWM's held-out Sharpe proves unstable while JPM's stays near 1.632.
Recommendation: IWM first, JPM as alternate, AAPL third.