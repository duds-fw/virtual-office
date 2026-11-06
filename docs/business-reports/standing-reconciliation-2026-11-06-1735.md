# Standing Reconciliation — 2026-11-06 17:35

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1793957694740)

## Account (IDR)
| Item | Value |
|---|---:|
| NAV | 935051.250635545 |
| Cash | 523032.5625054954 |
| Net exposure | 412018.6881300496 |
| Gross exposure | 701116.8904518448 |
| Leverage | 0.7498165367676933 |
| Realized PnL | -6731.662233414183 |
| Fees paid | 2713.3339217214993 |
| Drawdown % | 0.064948749364455 |
| Open positions | 5 |
| Trades today | 2 |

## NAV check
cash + net exposure = NAV

523032.5625054954 + 412018.6881300496 = 935051.2506355450  
Reported NAV = 935051.250635545  
Difference = 0.0000000000 (reconciles)

## Position-level gross/net (IDR)
| Symbol | Side | Value |
|---|---|---:|
| XLE | buy | 139127.60734170413 |
| XOM | buy | 136835.96364211122 |
| NVDA | buy | 140302.1091535659 |
| GLD | sell | -144549.10116089752 |
| IWM | buy | 140302.1091535659 |

Sum of signed values (net exposure) = 412018.68813004963  
Sum of absolute values (gross exposure) = 701116.8904518447

## Result
PASS — cash + net exposure = NAV (no discrepancy; gross/net reconstructed from positions).