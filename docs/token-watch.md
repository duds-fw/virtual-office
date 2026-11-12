# Token Optimisation Watch

The **Token Optimisation Watch** feature tracks and reports the number of tokens consumed by the office and its agents. It helps operators maintain token budgets and identify anomalies.

## How to use

- The feature is automatically enabled at start‑up.  
- Logs are written to `state/token-usage.log`.  
- Run `rtk metrics token-watch` to view the current usage summary.  
- A notification is sent to the owner when a daily quota threshold is reached.

Feel free to adjust the thresholds in `config/token-watch.yaml`.
