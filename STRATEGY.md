# Strategy

## Idea

A long-only, equal-weight band rebalancer over the four tokenized stocks
(NVDAX, QQQX, SPYX, TSLAX). The bot holds 24% of equity in each symbol (96%
invested, 4% cash buffer) and rebalances toward those targets every minute:

- **Overweight** (value more than $0.25 above target): sell the excess back
  toward the target — sell the winners.
- **Underweight** (value more than $0.25 below target): buy the shortfall
  back toward the target — buy the dips.

This is mean reversion at the portfolio level. It harvests the symbols'
intraday swings while staying long the market's drift, and it never chases a
trend. One order per symbol per bar at most; every order is at least $1;
buys are capped by cash on hand and by the 50%-of-equity position cap.

## Why this, and not dip-scalping

I tested the EMA dip-scalping family first (buy below a short EMA, sell a
fixed distance above the fill, hard stop) across ~10,000 parameter
combinations in an offline simulator that reproduces the harness fill model
exactly (verified: it reproduces buy-and-hold's +$1.96 and the harness grade
to the cent). No dip-scalp parameter set was profitable in both halves of the
dev window: 1-minute returns have positive lag-1 autocorrelation (dips keep
dipping for a few minutes), and after a 60 bp dip below a 240-bar EMA the
median 60-minute forward return is only +3.5 bp against a ~31 bp round-trip
cost, so win rates sat at 8–19%. Trend-following was worse (the kit's
ema-cross baseline loses $64.77 on the dev window; my trend-filtered core
lost $16–28). The rebalancer was the only family that was clearly positive,
robust across bands/weights, and met the guardrails.

## Dev-window validation (kit harness, `grade-local --driver process`)

| metric | value |
| --- | --- |
| net PnL | **+$1.955582** |
| trades | 45 over 4 symbols |
| win rate | 50% |
| max drawdown | 1.42% |
| fees | $1.97 |
| guardrails | met (trades, symbols, drawdown) |
| rejected orders | 0 |

Quarter-by-quarter (6 h each), the strategy tracks the market: Q1 −$3.04,
Q2 +$11.14, Q3 −$3.56, Q4 −$12.17 at weight 24%. It is long-only, so it gains
in rising stretches and gives back in falling ones — the dev window as a
whole drifts up slightly, which is what the +$1.96 is made of.

## Parameters

- Target weight: 24% of equity per symbol (2400 bps)
- Rebalance band: $0.25 of deviation from target; trades move the position
  back to target minus half the band
- Minimum order: $1 (the harness minimum)
- Max slippage: 150 bps from the latest close (1-minute opens essentially
  never move that far; a wider gap just rejects the order for that bar)

## Determinism

Fixed symbol order, integer (bigint) arithmetic only, no clock, no
randomness, no environment reads, no network, no files outside the
repository. Two runs on the same data produce identical orders.
