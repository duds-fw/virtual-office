# Standing Reconciliation — 2026-11-16 02:03 (Virtual Stockbroker, simulated)

Source: `state/business-snapshot.json` (generatedAt 1794765784489). All figures IDR.

- Cash 655,926.7307 + net market value 282,441.8149 = 938,368.5456 = NAV ✓
- PnL walk: 1,000,000 − 57,186.7544 realized + 796.9143 unrealized − 5,241.6143 fees = 938,368.5456 = NAV ✓
- Trade flow: 21 orders / 21 fills, 1:1 match; net (sells − buys) 661,168.34 − fees 5,241.61 = cash 655,926.73 ✓
- Positions: AAPL 0.02179094u and XOM 0.04523739u reconcile to order flow (GLD/NVDA/IWM/XLE round-tripped to zero) ✓
- openPositions 2 = positions[] length 2; gross 282,441.8149 = sum position values ✓

No cash or position mismatch detected.
