# Standing reconciliation — 2026-11-23 02:25

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-23, generatedAt 1795372030889). The capital is simulated.

## 1. Reconciliation identity

NAV = cash + sum of signed position market value.

| Component | IDR |
|---|---|
| cash | 928,351.2869664844 |
| AAPL (buy, long) | +136,327.8956542943 |
| GLD (sell, short) | −134,724.91809856737 |
| net position value | 1,602.9775557269168 |

Cash + net = 928,351.2869664844 + 1,602.9775557269168 = 929,954.2645222113, which is `account.nav` exactly.

**Difference: 0.00 IDR.** Zero to the cent, and zero at the last digit the snapshot stores. Gross exposure 271,052.8137528617 equals the sum of the two absolute position values and equals `account.gross`.

## 2. Position-level check

| Position | units x priceIdr | valueIdr | Agrees |
|---|---|---|---|
| AAPL buy, 0.02179093985297899 x 6,256,173.28 | 136,327.89565429429 | 136,327.8956542943 | yes, difference 0.00 |
| GLD sell, 0.022847996072243058 x 5,896,574.8100000005 | 134,724.91809856732 | 134,724.91809856737 | yes, difference 0.00 |

Unrealised PnL also ties: AAPL −4,519.483853659347 and GLD +5,121.313659764395, net +601.829776105048.

## 3. Ledger

27 orders, 27 fills, 0 orders still unfilled. Each order has exactly one fill and each fill references an existing order.

Strategy behind every order: 27 of 27 name a strategy in `reason`, and 27 of 27 carry a `riskApproval` block (checkedAt, measured, warnings empty). Only 1 of 27 (ord_mwn41qbt001) carries an explicit `strategyId` field and `riskApproval.backingStrategy`; the other 26 record the strategy only inside the `reason` string. 4 of 27 are `orphan exit` orders (strategy not promoted at the time): ord_mwq1q9c9009, ord_mwk6t684001, ord_mwe95qfj003, ord_mwe95qen001. Each names a strategy that exists in `strategies[]`.

## 4. Cash and settlement integrity

- Cash mismatch: none. The NAV identity closes exactly.
- Position with no order behind it: none. AAPL 0.02179093985297899 traces to ord_mwd8hwod005 (buy, same units, notional 140,847.37950795362 = units x 6,463,575.25). GLD 0.022847996072243058 traces to ord_mwokutrj005 (sell, same units, notional 139,846.23175833176 = units x 6,120,721.98). Both backing strategies are promoted.
- Order without a fill: none (27 of 27).
- Fill price differing from its order price: none. All 27 fill prices equal the price on their order, to the last digit.
- P&L closure: 1,000,000 + (−63,738.22499143033) + 601.829776105048 − 6,909.340292463753 = 929,954.2644922110 against NAV 929,954.2645222113, a difference of 0.00003 IDR, zero to the cent.

## 5. Observation (no amount attached)

All 27 fills carry `"currency": "USD"` while capital, account, `priceIdr` and `notionalIdr` are IDR. No FX rate is in the snapshot, so the label cannot be checked from this file. Flagged for the desk, not counted as a mismatch.

## 6. Risk state

killSwitch false; tradesToday 0; leverage 0.2914689722855589 (limit 2); drawdown 0.07004573547778872 (ceiling 0.25); 2 open positions (limit 6).

## Verdict

**CLEAR.** cash 928,351.2869664844 + net position value 1,602.9775557269168 = NAV 929,954.2645222113, difference 0.00 IDR. Both positions price out exactly, both trace to a filled order, all 27 orders are filled at their order price, and all 27 carry a risk approval.
