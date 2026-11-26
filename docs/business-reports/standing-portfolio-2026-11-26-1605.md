# Standing Portfolio Patrol — 2026-11-26 16:05 (office local clock, UTC+8)

Source: `business-snapshot.json` (2026-11-26) and `business-market.json`. Simulated capital only: no live trading, no real money, no broker or adviser status.

## 1. Capital

| Item | Value |
| --- | --- |
| Simulated capital (start) | 1,000,000 IDR |
| NAV | 933,130 IDR |
| Cash | 933,411 IDR (100.03% of NAV) |
| Gross exposure | 284,509 IDR (30.49% of NAV) |
| Net exposure | −281 IDR (−0.10% of gross) |
| Realised P&L | −63,738 IDR (−6.37% of capital) |
| Fees paid | 6,919 IDR (0.69% of capital) |
| Open positions | 2 |

Values in IDR. Drawdown 6.69% (limit 25%, kill switch off); leverage 0.305x against the 2x cap.
28 orders, 28 fills; 0 trades today, 0 refusals; 5 promoted strategies all skipped. Cash exceeds NAV: short GLD against long AAPL.

## 2. Exposure

| Symbol | Family | Side | Units | Value (IDR) | % of NAV |
| --- | --- | --- | --- | --- | --- |
| AAPL | equities | buy | 0.0218 | 142,114 | 15.23% |
| GLD | etfs | sell | 0.0237 | 142,395 | 15.26% |

Totals by market family:

- Equities: 142,114 IDR (15.23% of NAV), AAPL long only.
- ETFs: 142,395 IDR (15.26% of NAV), GLD short only.
- Indices: none.
- FX: none.
- Crypto: none.
- XMR: none.
- Futures: none.

## 3. One risk

**A 6.69% hole in a market-neutral book.** NAV 933,130 IDR sits 6.69% below the 1,000,000 IDR simulated capital, and the gap is mostly realised: −63,738 IDR realised P&L plus 6,919 IDR fees, 7.07% of capital gone.
Open positions hold 3,788 IDR unrealised (0.41% of NAV) — only 5.94% of the realised loss.
Nothing in the structure earns it back: gross 30.49% of NAV, net exposure −281 IDR (AAPL long 142,114 against GLD short 142,395), and 0 trades today.

## 4. One opportunity

**648,621 IDR idle, 69.51% of NAV.** Cash 933,411 IDR against gross 30.49%, with 2 of 6 permitted slots used.
Nearest candidate: XMRUSD, tradable, +1.50% today (`ret1d`), −16.14% over 20 sessions (`ret20d`).
Its promoted strategy `XMRUSD-mean_reversion-entry2-period30` was skipped this tick for "no entry signal".

## 5. One action

**Next tick: one full-size entry, per-order floor 20,000 IDR.** Fill the first promoted strategy that fires (XMRUSD, then IWM) at 20% of NAV — 186,626 IDR, not the 5,000 IDR `minNotionalIdr` floor — and batch anything smaller.
28 fills have cost 6,919 IDR in fees (247 IDR each) while 4 of 6 slots and 648,621 IDR of NAV stay unexposed.

## 6. Verdict

Under-deployed and flat: 6.69% drawdown, 30.49% gross, 69.51% of NAV idle — one full-size entry next tick is the highest-value move.
