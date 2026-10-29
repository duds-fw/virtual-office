# Standing Compliance Report — 2026-10-30

Snapshot date 2026-10-30; account NAV 1,600,784.43 IDR; cash 427,604.64; gross 1,173,179.79 (73.29% of NAV); leverage 0.73 (limit 2.0); drawdown 0%; open positions 5 (limit 6); trades today 16 (limit 20); realised P&L -36,762.22 IDR (-3.68% of start capital), fees 4,466.75 IDR; kill switch off. All hard limits within thresholds; no order refusals or blocks recorded (all 16 orders status=filled).

Risk approval warnings logged on two filled orders:
- ord_mvu0iw87003 (GLD sell 0.0250u, market etfs, 169,622.60 IDR): "near_max_gross" — gross exposure would be 80.7% of NAV, close to the 100% limit.
- ord_mvsg6886001 (JPM sell 0.0125u, office/harness, 76,295.69 IDR): "near_max_position" — JPM would be at 20.0% of NAV, close to the 20% limit.

Position concentration now: JPM 14.42%, XOM 14.72%, XLE 14.72%, NVDA 14.72%, GLD short 14.72% of NAV. GLD short position held per GLD-momentum-lookback30 strategy (promoted, validated). XLE fast10/slow30 strategy still in "research" status (not promoted); 4 other strategies promoted (XLE 10/20, XOM 10/30, NVDA mean-reversion entry1 period30, GLD momentum lookback30 threshold0). No daily-loss cap breach (limit 5%); single-order pct of NAV max observed 15.0%. Min notional 5,000 IDR (all orders above). Warns flagged only; nothing refused.

No refusals worth noting; watch gross exposure proximity to limits on near_max_gross alerts.