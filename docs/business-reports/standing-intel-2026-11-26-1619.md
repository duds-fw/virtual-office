# Standing intelligence refresh — 2026-11-26 16:19 (office clock, Asia/Jakarta)

Source: `/home/stocks/state/business-market.json` and `/home/stocks/state/business-snapshot.json`
(2026-11-26), with the two promoted mean-reversion rules re-measured on the office's own signal
code (`strategy.js`, `mean_reversion`: z = (close − SMA(period)) / stdev of the same window, long
at z ≤ −entry) over the 120 bars to the 2026-11-25 close.

## The markets that moved most

**Over one day** — NVDA −3.91% (the series is refused, so the office cannot trade it), META +3.40%,
AMZN −3.12%, GOOGL −2.13%, NDX −1.99%, XMRUSD +1.50%.

**Over five days** — XMRUSD **+13.60%**, AMZN −8.71%, XLK −4.90%, ETHUSDT-PERP +4.30%,
GLD −4.03%.

**Over twenty days** — NVDA −30.68%, ETHUSDT-PERP −24.38%, SOLUSDT −21.11%, BTCUSDT −20.54%,
XLK −18.43%, XMRUSD −16.14%, GOOGL −15.94%, GLD −12.33%. AAPL, the office's other leg, is
**+3.42%** over the same twenty days (+0.43% today).

The shape of it: the crypto complex fell by a fifth to a quarter over the month and the technology
complex fell with it (XLK −18.4%, GOOGL −15.9%, NVDA −30.7%), while Monero whipsawed — down 16%
over the month but up 13.6% in the last five sessions, the strongest five-day move of any
instrument in the file. Gold fell 12.3% over the month. Apple rose.

## The standing positions

| Position | Direction | Value | % of NAV | Unrealised | 1d / 5d / 20d in the instrument |
|---|---|---|---|---|---|
| AAPL | long | 142,113.82 IDR | 15.23% | +1,266.44 | +0.43% / +0.89% / +3.42% |
| GLD | short | 142,395.23 IDR | 15.26% | +2,521.14 | +0.61% / −4.03% / −12.33% |

Both legs are working: the month's decline in gold has paid the short 2,521.14 IDR, and Apple's
rise has paid the long 1,266.44 IDR. They are not a hedge — different instruments, opposite
directions, and the loss on a joint move scales with the full 284,509.04 IDR gross.

## The one thing that changed since the last report

**The Monero rule fired long five times before the office was allowed to act on it, and the
promotion sweep then closed the one position it did take.**

`XMRUSD-mean_reversion-entry2-period30` produced a long signal on 2026-11-13, 11-14, 11-15, 11-16
and **2026-11-20** (z = −2.61, −3.70, −2.50, −2.33, −2.27; the 11-20 close of 455.28 was the
deepest). The rule was promoted on **2026-11-22 19:42 UTC** — two days after that last signal — so
the desk placed no order, and it was right to: no order opens risk without a promoted strategy
behind it. The office still holds no Monero position and the ledger holds no Monero order. That is
not a missed trade; it is a rule that was not yet live when it was worth taking.

The IWM rule tells the other half of the story. `IWM-mean_reversion-entry1-5-period10` fired long
on **2026-11-20** (z = −1.96, close 256.61) and the desk bought 139,846.23 IDR at 06:07:43 UTC
that morning. The next morning, 2026-11-21 06:47 UTC, the position was sold back — the ledger
records the reason as `orphan exit: strategy "IWM-mean_reversion-entry1-5-period10" is not
promoted`. The promotion sweep, not the rule, closed it. The rule has since been re-promoted
(held-out Sharpe 0.81 over 22 held-out trades) and holds a clean record since.

**Where the two dormant rules stand now** (2026-11-25 close, the office's own signal code):

- **IWM**: close 268.87, 10-bar mean 269.07, sd 6.405, **z = −0.031** — sitting on its mean. A
  long needs a close at or below **259.46** (−3.5%); a short needs 278.67.
- **XMRUSD**: close 517.21, 30-bar mean 554.36, sd 55.207, **z = −0.673**. A long needs a close at
  or below **443.94** (−14.2%); a short needs 664.77. The rule has produced no signal at all since
  it was promoted, because the 30-bar mean is still being dragged down by the month's own fall.

The Monero distance is the one the owner should read: the pair is 13.6% up in five sessions and the
rule still cannot act, because the mean it measures against has fallen with the market and the
price has not fallen far enough below it. That is the rule working as written, and it is also why
84.77% of the book's capital is idle.

Simulated capital. No live broker, no real money.
