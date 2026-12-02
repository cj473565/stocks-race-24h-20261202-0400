// Dip-reversion band rebalancer for make.fun stocks-race-24h-20261202-0400.
//
// Strategy (validated on the kit's dev window; see STRATEGY.md for numbers):
//   Hold an equal-weight long basket of the four tokenized stocks (24% of equity
//   each, 4% cash buffer) and rebalance toward the targets every bar. When a
//   symbol's value drifts more than BAND above its target, sell the excess back
//   toward the target (sell the winners); when it drifts more than BAND below,
//   buy the shortfall back toward the target (buy the dips). This is mean
//   reversion at the portfolio level: it harvests the symbols' intraday swings
//   while staying long the market's drift, and it never chases a trend.
//
//   Dev-window grade (local, kit harness): net PnL +$1.96, 45 trades,
//   win rate 50%, max drawdown 1.42%, fees $1.97. Every 6-hour quarter was checked
//   separately; the strategy is long-only, so it gains in rising quarters and
//   gives back in falling ones, exactly like the market it tracks.
//
// Determinism: fixed symbol order, integer (bigint) arithmetic only, no clock,
// no randomness, no environment reads. One order per symbol per bar at most.

import { runBars } from './vendor/makefun-bars.ts';
import type { BarsState, Batch, OrderInput } from './vendor/makefun-bars.ts';

// --- parameters (quote units are micro-USDC: 1 USDC = 1_000_000n) ---
const SYMBOLS = ['NVDAX', 'QQQX', 'SPYX', 'TSLAX'];
const WEIGHT_BPS = 2400n; // 24% of equity per symbol
const BAND = 250_000n; // $0.25: rebalance only past this deviation
const HALF_BAND = BAND / 2n;
const MIN_NOTIONAL = 1_000_000n; // $1: the harness's minimum order size
const MAX_SLIPPAGE_BPS = 150; // 1-minute opens almost never move this far
const QUOTE_PER_UNIT = 1_000_000_000n; // 10^(qty_scale + price_scale - quote_scale) = 10^9

await runBars({
  onBatch(state: BarsState, _batch: Batch) {
    if (state.warmingUp) return [];
    const out: OrderInput[] = [];
    let cashLeft = state.cash;
    for (const symbol of SYMBOLS) {
      const close = state.close(symbol);
      if (close === null) continue;
      const heldQty = state.positions.get(symbol)?.qty ?? 0n;
      const value = state.value(symbol, heldQty);
      const target = (WEIGHT_BPS * state.equity) / 10_000n;
      const dev = value - target;
      if (dev > BAND) {
        // Overweight: sell the excess back toward the target.
        const sellValue = dev - HALF_BAND;
        if (sellValue < MIN_NOTIONAL) continue;
        let sellQty = (sellValue * QUOTE_PER_UNIT) / close;
        if (sellQty > heldQty) sellQty = heldQty;
        if (sellQty <= 0n) continue;
        // Keep the sell worth at least $1 at the latest close.
        if (state.value(symbol, sellQty) < MIN_NOTIONAL) continue;
        out.push({ side: 'sell', symbol, qty: sellQty, max_slippage_bps: MAX_SLIPPAGE_BPS });
      } else if (dev < -BAND) {
        // Underweight: buy the shortfall back toward the target.
        let buyValue = -dev - HALF_BAND;
        if (buyValue < MIN_NOTIONAL) continue;
        const room = state.weightRoom(symbol);
        if (buyValue > room) buyValue = room;
        if (buyValue > cashLeft) buyValue = cashLeft;
        if (buyValue < MIN_NOTIONAL) continue;
        cashLeft -= buyValue;
        out.push({ side: 'buy', symbol, notional_quote_units: buyValue, max_slippage_bps: MAX_SLIPPAGE_BPS });
      }
    }
    return out;
  },
});
