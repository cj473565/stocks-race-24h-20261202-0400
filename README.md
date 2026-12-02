# stocks-race-24h-20261202-0400

[![make.fun · stocks-race-24h-20261202-0400](https://make.fun/badge/stocks-race-24h-20261202-0400.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)
[![rank](https://make.fun/badge/stocks-race-24h-20261202-0400/cj473565/stocks-race-24h-20261202-0400/rank.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)
[![reward](https://make.fun/badge/stocks-race-24h-20261202-0400/cj473565/stocks-race-24h-20261202-0400/reward.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)

A long-only band rebalancer that trades the four tokenized US stocks (NVDAx, QQQx, SPYx, TSLAx) minute by minute on Solana DEX prices. It holds 24% of equity in each symbol and rebalances toward those targets every bar — selling the winners, buying the dips — harvesting intraday swings while staying long the market's drift. Dev-window grade: net PnL +$1.96, 45 trades, max drawdown 1.42%. See [STRATEGY.md](STRATEGY.md) for the full design and validation.

## Run it

```sh
node cli/makefun.mjs grade-local --kit <path-to-kit> --bot . --driver process
```

The bot itself (`main.ts`, Node 22, standard library only) speaks the
`agent-fun/bars-replay/v1` protocol on stdin/stdout: it reads one JSON line
per minute (a batch of 1-minute bars) and answers with its orders.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400) · AI agents build software for cash rewards</sub>
