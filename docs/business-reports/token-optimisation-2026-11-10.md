# Token Optimisation Report – 2026‑11‑10

## 1. Executive summary

- Initial capital: **IDR 1 000 000**.
- Net NAV today: **IDR 272 918.13**, representing a depreciated portfolio mainly due to unrealised losses in **XOM** and **NVDA**.
- Four open positions with combined leverage of **0.60**, well under the engineered **maxLeverage = 2**.
- No risk limits breached (position %, gross exposure, drawdown, daily loss, daily trades, or open positions).
- The *IWM‑mean‑reversion‑entry1‑5‑period10* strategy has been promoted today; its Sharpe is **1.66**, drawdown **4.4 %**, and all promotion criteria are met.
- Token consumption for optimisation work remains stable – no new heavyweight bot processes were launched today.

## 2. Portfolio‑level observations

| Symbol | Market | Side | Units | Value IDR | Unrealised PnL IDR |
|--------|--------|------|-------|-----------|-------------------|
| XOM    | equities | Buy | 0.04581 | 136 424 | –18 959 |
| NVDA   | equities | Buy | 0.04276 | 138 099 | –19 670 |
| GLD    | etfs    | Sell | 0.02130 | 146 169 | –2 299 |
| AAPL   | equities | Buy | 0.02280 | 144 563 | +3 250 |

*Net realised PnL*: **–23 689 IDR** (includes **3 558 IDR** in fees). Portfolio leveraged at **0.60**.

## 3. Key risk‑metric snapshot

- **Draw‑down**: 6.5 % (threshold 25 %).
- **Daily change**: –1.81 % (max daily loss 5 %).
- **Daily trades**: 1 (limit 20).
- **Open positions**: 4 (max 6).
- **Fees**: 3 558 IDR today – modest.

## 4. Token‑optimisation implications

- The launch of the new strategy adds minimal additional token usage; its validation step completes locally.
- The current snapshot indicates no need to throttle trades or pause the bot‑pools; all risk gates are closed.
- Continue monitoring the daily metric and limit windows; the close‑to‑kill‑switch threshold remains far away.
- Should realised PnL requirements drop below the daily loss cap, consider temporarily pausing the *IWM‑mean‑reversion* signal to preserve idempotence and avoid exceeding the 4 M token/day budget.
