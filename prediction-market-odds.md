# The Price Isn't the Probability: Where Prediction Markets Bend

## A number that sounds like a fact

Turn on a game or open a news site these days and you'll see a line like "markets give the Chiefs a 72% chance." It's said the way a weather forecast is said. The number comes from a prediction market, where people buy contracts that pay $1 if something happens and nothing if it doesn't. If a contract costs 72 cents, the story goes, the crowd thinks it's 72% likely.

Most of the time, that story holds up surprisingly well. But a price is not a poll. It's whatever the last buyer and seller agreed to, and people buy things for reasons other than what they believe. Some want a lottery ticket. Some are watching the game and feeling lucky. Some plan to flip the contract to someone else in ten minutes. Those reasons bend the price, and they bend it in predictable places: on cheap long-shot contracts, in the final minutes of games, and right after a shock.

This piece walks through where the numbers hold, where they bend, and how to read them.

## How a price is supposed to become a probability

The idea is simple. If a contract that pays $1 trades at 30 cents but the thing really happens half the time, anyone paying attention can buy it and make money on average. They keep buying until the price climbs toward 50 cents. If it trades too high, they sell. Like water finding its level, the price should settle where the crowd's best guess is.

Two details make this work, and both matter later.

1. **The price is set at the edge, not by the average person.** A famous study of the 1988 Iowa election market found most traders were biased toward their own candidate. The price was still almost exactly right, because a small group of about 22 careful traders did most of the price-setting ([Forsythe et al. 1992](https://gwern.net/doc/statistics/prediction/election/1992-forsythe.pdf)). Think of an auction: only the last few bidders decide the final price.
2. **The careful traders have to be willing and able to step in.** If they can't bet much, or the trade isn't worth their time, nobody corrects the crowd. On PredictIt, where each trader was capped at $850 per contract, prices drifted further from reality than on other sites ([Zitzewitz 2026](https://www.nber.org/papers/w35845)).

So the honest version of the claim is: a price reflects the crowd's belief when the people who know better have a reason to fix it. Where they don't, other motives can show through.

## The lottery-ticket problem

Cheap contracts are the clearest place where price and probability part ways. A study of 46,282 Kalshi contracts from 2021 to April 2025 found that contracts bought at 10 cents or less lost more than 60% of the money put into them ([Bürgi, Deng & Whelan 2026](https://www2.gwu.edu/~forcpgm/2026-001.pdf)). In plain terms, things priced at "under 10%" happened far less often than that. Contracts above 70 cents, meanwhile, earned a small profit. The same pattern shows up on Intrade, where contracts priced at 20 cents won only 15.3% of the time ([Page & Clemen 2013](https://people.duke.edu/~clemen/bio/Published%20Papers/45.PredictionMarkets-Page&Clemen-EJ-2013.pdf)), and on Polymarket, where buys under 10 cents lost about 19 cents on the dollar ([Cardozo & Rivero-Wildemauwe 2026](https://arxiv.org/abs/2609.12878)).

Economists call this the favorite-longshot bias, and it's been seen at horse tracks for decades. The reason is easy to feel. A 5-cent contract that hits pays 20 to 1. That's a lottery ticket, and people pay extra for lottery tickets. They're buying a thrill and a story, not just a probability.

There's also the math of swings, which is what first got me thinking about this. A contract that moves from 10 cents to 20 cents doubles your money. One that moves from 60 to 70 cents gains 17%. If you're trading during a game rather than holding to the end, the cheap side looks like it has far more upside. But bigger swings don't mean a better average. In a fair market, every contract's expected profit is zero whatever its price. In real markets the cheap ones do worse than zero, because the crowd chasing those swings overpays.

Who's on the other side? Mostly patient traders who post orders and wait. On Kalshi, people who hit existing orders lost about 31% on average, while people who posted the orders lost only about 10% (Bürgi et al.). The lottery-ticket buyers are, in effect, funding the people who sell them the tickets.

## Live games: where hope gets priced in

Prediction markets now let you trade while the game is on. Prices jump with every basket and turnover, and the screen looks a lot like a stock ticker. That changes who's trading and why.

The research on live betting finds three things.

- **Scores are priced fast and mostly right.** In a study of 2,528 soccer goals, the scoring team's chances jumped about 22 points on average, and trying to profit from any drift afterward lost money ([Croxson & Reade 2014](https://scispace.com/pdf/information-and-efficiency-goal-arrival-in-soccer-betting-2oom4b4u7h.pdf)).
- **Shocks cause brief mistakes.** Prices over-react to surprise goals by underdogs and under-react to expected goals by favorites. The error is a point or two and mostly gone in five or six minutes ([Choi & Hui 2014](https://acfr.aut.ac.nz/__data/assets/pdf_file/0013/30046/AFM_2012_120.pdf)). Another study with 10-second prices found the worst error about 20 seconds after a goal ([Angelini, De Angelis & Singleton 2022](https://cris.unibo.it/retrieve/8c5e3d3d-d36f-4279-b566-da91767d1a5c/information_efficiency_angelini_de_angelis_singleton.pdf)).
- **The end of the game is where long shots go wrong.** Traders overrate comebacks in the final minutes, a pattern one paper nicknamed the "Yogi Berra bias" after "it ain't over till it's over" ([Page 2012](https://ideas.repec.org/a/taf/applec/44y2012i1p81-92.html)). On Betfair, across 215,000 soccer matches, people buying the cheapest in-game bets lost about 70% by the final minutes ([Whelan 2026](https://www.karlwhelan.com/Papers/Betfair.pdf)).

That last point is the one people feel in their gut. You're watching your team down 12 with six minutes left. The contract costs a dime. It's not a forecast anymore. It's a ticket to keep hoping.

Is that the same as people buying cheap contracts just to flip them? Probably not, mostly. If speculators were buying to resell, the overpricing should be worst when there's plenty of time left to find a buyer. Instead it's worst at the end, when there's almost no time left. That fits fans buying hope better than traders planning a quick flip. No study has yet tracked individual accounts to see whether late long-shot buyers sell early or hold to the buzzer.

## Checking it on Kalshi: 404 NBA games

Most of the live-game research above comes from soccer on Betfair. I wanted to see whether the same thing shows up in US basketball on Kalshi, so I pulled minute-by-minute prices for every NBA game market Kalshi settled this season, 404 games from October 4 to December 7, 2026. For each minute, I recorded the price and then checked who won.

![Late in NBA games, cheap underdog contracts win less often than their price says](nba_longshot_calibration.png)

*Kalshi public market data, 404 NBA game markets settled Oct 4 to Dec 7, 2026 (includes preseason). Minute-by-minute bid/ask midpoints. Bars on the final-stretch points show the 95% range from resampling games. Final stretch = 105+ minutes after tip-off.*

In the first 70 minutes or so of a game, prices line up with reality almost exactly. A contract priced around 15 cents won 14.9% of the time. A 25-cent contract won 25.7%. The crowd is doing its job.

In the final stretch, the cheap side slips below the line. Underdog contracts priced around 7 cents won only 3.2% of the time. Ones around 15 cents won 10.8%, and ones around 25 cents won 20.2%. Put another way, late-game long-shot buyers paid roughly twice the fair price for the cheapest contracts. That matches the soccer findings: the end of the game is when hope is most overpriced.

A few honest limits. This is one partial season, so the ranges are wide, especially for the cheapest contracts. I used the midpoint between the best bid and ask, not actual trades, and I ignored fees. I estimated tip-off from when the price first moved, which can be off by a few minutes. And I counted both sides of each game, which mirrors the chart above 50 cents, so I only show the underdog half.

## Other ways a price can bend

Long shots and late-game hope aren't the only forces at work. Three others are worth knowing.

**One big wallet can hold a price up.** In the two weeks before the 2012 election, a single Intrade trader lost close to $4 million and made about a third of all bets on Romney. Better odds were available on other sites, so the researchers judged a profit motive "extremely unlikely" and suspected an attempt to prop up the campaign's image ([Rothschild & Sethi](https://rajivsethi.substack.com/p/the-romney-whale-13-09-26)). Other traders took the other side and profited, but the gap didn't close. A crowd can't outvote one person with a bigger checkbook, at least not right away.

**People buy things they know are worthless if they expect someone else to pay more.** This is greater-fool trading. In a 2025 lab experiment, people bid on a token they knew was worth almost nothing, and kept bidding for about five rounds because they expected a next buyer ([Holzknecht et al. 2025](https://orbilu.uni.lu/bitstream/10993/66085/1/Greater%20Fool%202025%201-s2.0-S0014292125002302-main.pdf)). Classic lab markets since 1988 have shown bubbles even when the asset's fair value is easy to work out ([Smith, Suchanek & Williams 1988](https://ideas.repec.org/a/ecm/emetrp/v56y1988i5p1119-51.html)). A fixed end date, like the final buzzer, shortens these games. It doesn't stop them.

**Trading volume can be fake.** About a quarter of Polymarket volume over three years looked like wash trading, meaning people trading with themselves, and the share was about 45% in sports ([Kanoria, Ma, Sethi & Sirolly 2025](https://fortune.com/2025/11/07/polymarket-wash-trading-inflated-prediction-markets-columbia-research/)). A busy market isn't proof of a confident crowd.

Why is this all weaker than in the stock market? Because a prediction contract pays exactly $1 or $0 on a known date. It's a game of hot potato where everyone can see the clock. A growth stock has no final whistle, so an overpriced stock can stay overpriced for years. A sports contract gets its answer in hours.

## How to read a prediction market price

None of this means prediction markets are broken. In the middle of the range they're remarkably good, often better than polls or pundits. Short-dated sports markets are among the best calibrated of any category ([Le 2026](https://arxiv.org/pdf/2602.19520)). The point is that a price is a measurement, and every measurement has conditions where it reads high or low.

A bathroom scale is a decent analogy. It's accurate most of the time, but it reads wrong if you lean on the sink. Prediction markets have their own versions of leaning on the sink:

1. **Treat prices under about 15 cents as "unlikely," not as a precise number.** A 5% price is often a 2% or 3% event with a lottery premium on top.
2. **Be most skeptical late in a game.** That's when the crowd is most emotional and the long shot is most overpriced.
3. **Give a sudden swing a few minutes.** Right after a shock, the price is still finding its level.
4. **Check whether one trader is moving the market.** A thin market, or a price that disagrees with other venues, can reflect one big wallet rather than a crowd.
5. **Don't confuse busy with sure.** Heavy volume can be fake, and it doesn't make a price more right.

The broadcast graphic that says "markets give them a 4% chance" isn't lying. It just isn't telling you the whole story. It's reporting what the last buyer paid, and the last buyer might have been a fan on the couch buying hope.

## Appendix: the Python code

This script rebuilds the NBA chart from scratch using Kalshi's public API. It needs no account or API key, just `requests`, `pandas`, `numpy` and `matplotlib`. Run it and it prints both tables and saves the chart. Kalshi keeps adding games, so a later run will include more of the season and the numbers will shift a little.

```python
"""Do late-game NBA prices on Kalshi overrate the underdog?

Pulls every settled NBA game market from Kalshi's public API, records the
minute-by-minute bid/ask midpoint for the 3 hours before each market closed,
and compares the price of each contract with how often it actually won.
No API key needed. Requires: requests, pandas, numpy, matplotlib.
"""
import time
import numpy as np
import pandas as pd
import requests

API = "https://api.elections.kalshi.com/trade-api/v2"
SERIES = "KXNBAGAME"
WINDOW_MIN = 180          # minutes of prices before each market closed
MAX_SPREAD = 0.10         # skip minutes where ask - bid is wider than 10 cents
START_MOVE = 4            # tip-off = first minute the price moves 4 cents from pregame
EARLY = (0, 70)           # minutes after tip-off
LATE = (105, 200)
EDGES = [2, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 99]


def get(path, **params):
    r = requests.get(f"{API}{path}", params=params, timeout=30)
    r.raise_for_status()
    return r.json()


def settled_games():
    """One settled market per game: ticker, close time, and 1 if it won."""
    rows, cursor = [], None
    while True:
        params = dict(series_ticker=SERIES, status="settled", limit=1000)
        if cursor:
            params["cursor"] = cursor
        page = get("/markets", **params)
        rows += page["markets"]
        cursor = page.get("cursor")
        if not cursor:
            break
    games = {}
    for m in rows:
        if m["result"] in ("yes", "no") and m["event_ticker"] not in games:
            games[m["event_ticker"]] = dict(
                ticker=m["ticker"],
                close=int(pd.Timestamp(m["close_time"]).timestamp()),
                won=int(m["result"] == "yes"),
            )
    return pd.DataFrame(games.values()).sort_values("close")


def minute_prices(games, batch=10):
    """Price path for each game: index 0 = market close, 180 = three hours before."""
    paths = {}
    for i in range(0, len(games), batch):
        chunk = games.iloc[i:i + batch]
        data = get(
            "/markets/candlesticks",
            market_tickers=",".join(chunk.ticker),
            start_ts=int(chunk.close.min()) - WINDOW_MIN * 60 - 60,
            end_ts=int(chunk.close.max()),
            period_interval=1,
        )
        closes = dict(zip(chunk.ticker, chunk.close))
        for m in data["markets"]:
            close = closes[m["market_ticker"]]
            path = np.full(WINDOW_MIN + 1, np.nan)
            for c in m["candlesticks"]:
                k = round((close - c["end_period_ts"]) / 60)
                if not 0 <= k <= WINDOW_MIN:
                    continue
                try:
                    bid = float(c["yes_bid"]["close_dollars"])
                    ask = float(c["yes_ask"]["close_dollars"])
                except (KeyError, TypeError, ValueError):
                    continue
                if ask > 0 and ask - bid <= MAX_SPREAD:
                    path[k] = (bid + ask) * 50   # midpoint, in cents
            # carry the last known price forward through quiet minutes
            paths[m["market_ticker"]] = pd.Series(path[::-1]).ffill().values[::-1]
        time.sleep(0.2)  # be polite to the API
    return paths


def tipoff(path):
    """First minute (counting back from 3h before close) the price moves START_MOVE cents."""
    known = np.where(~np.isnan(path))[0]
    if len(known) == 0:
        return None
    pregame = path[known.max()]
    for k in range(WINDOW_MIN, -1, -1):
        if not np.isnan(path[k]) and abs(path[k] - pregame) >= START_MOVE:
            return k
    return None


def observations(games, paths):
    """One row per game-minute and side: price, won, minutes since tip-off."""
    out = []
    for g in games.itertuples():
        path = paths.get(g.ticker)
        if path is None:
            continue
        start = tipoff(path)
        if start is None:
            continue
        for k in range(start, -1, -1):
            p = path[k]
            if np.isnan(p):
                continue
            # count both sides of the game: the yes contract and its mirror image
            for price, won in ((p, g.won), (100 - p, 1 - g.won)):
                out.append((g.ticker, start - k, price, won))
    df = pd.DataFrame(out, columns=["game", "minute", "price", "won"])
    # drop decided games (1c / 99c) and bucket by price
    df = df[(df.price >= EDGES[0]) & (df.price < EDGES[-1])]
    df["bin"] = pd.cut(df.price, EDGES, right=False)
    return df


def calibration(df, lo, hi, n_boot=300, seed=7):
    part = df[(df.minute >= lo) & (df.minute <= hi)]
    table = part.groupby("bin", observed=True).agg(
        avg_price=("price", "mean"), win_rate=("won", "mean"),
        minutes=("won", "size"), games=("game", "nunique"))
    table["win_rate"] *= 100
    # 95% range by resampling whole games
    rng = np.random.default_rng(seed)
    ids = part.game.unique()
    groups = dict(tuple(part.groupby("game")))
    boots = []
    for _ in range(n_boot):
        sample = pd.concat([groups[i] for i in rng.choice(ids, len(ids))])
        boots.append(sample.groupby("bin", observed=True).won.mean() * 100)
    boots = pd.concat(boots, axis=1)
    table["low"] = boots.quantile(0.025, axis=1)
    table["high"] = boots.quantile(0.975, axis=1)
    return table.round(1)


def plot(early, late, path="nba_longshot_calibration.png"):
    import matplotlib.pyplot as plt
    e = early[early.avg_price < 50]
    l = late[late.avg_price < 50]
    fig, ax = plt.subplots(figsize=(8, 5.5))
    ax.plot([0, 50], [0, 50], ls="--", c="grey", lw=1, label="Price = real chance")
    ax.plot(e.avg_price, e.win_rate, "o-", c="#b9b8b0", label="First 70 minutes")
    ax.errorbar(l.avg_price, l.win_rate, yerr=[l.win_rate - l.low, l.high - l.win_rate],
                fmt="o-", c="#2a6fdb", ecolor="#2a6fdb80", label="Final stretch (105+ min)")
    ax.set(xlim=(0, 50), ylim=(0, 50), xlabel="Price paid for the underdog contract (cents)",
           ylabel="How often it actually won (%)")
    ax.set_title("Late in NBA games, cheap underdog contracts win\nless often than their price says",
                 loc="left")
    ax.legend(frameon=False)
    ax.spines[["top", "right"]].set_visible(False)
    fig.tight_layout()
    fig.savefig(path, dpi=200)


if __name__ == "__main__":
    games = settled_games()
    print(f"{len(games)} settled games")
    paths = minute_prices(games)
    df = observations(games, paths)
    early = calibration(df, *EARLY)
    late = calibration(df, *LATE)
    print("\nFirst 70 minutes after tip-off\n", early)
    print("\nFinal stretch, 105+ minutes after tip-off\n", late)
    plot(early, late)
```

## Sources

**Kalshi data.** Prices come from Kalshi's public market data (the `markets` and batch `candlesticks` endpoints of its trade API), pulled on December 8, 2026. I took every settled NBA game market from October 4 to December 7, 2026, one contract per game, and recorded the minute-by-minute midpoint of the best bid and ask, skipping minutes where the gap was over 10 cents or the game was already decided (1 cent or 99 cents). Tip-off was estimated as the first minute the price moved 4 cents from its pregame level. Ranges come from resampling whole games 300 times.

**Research cited**

- Angelini, De Angelis & Singleton (2022), [Informational efficiency and behaviour within in-play prediction markets](https://cris.unibo.it/retrieve/8c5e3d3d-d36f-4279-b566-da91767d1a5c/information_efficiency_angelini_de_angelis_singleton.pdf)
- Bürgi, Deng & Whelan (2026), [Makers and Takers: The Economics of the Kalshi Prediction Market](https://www2.gwu.edu/~forcpgm/2026-001.pdf)
- Cardozo & Rivero-Wildemauwe (2026), [The Favorite-Longshot Bias in Prediction Markets: Evidence from Polymarket](https://arxiv.org/abs/2609.12878)
- Choi & Hui (2014), [The Role of Surprise](https://acfr.aut.ac.nz/__data/assets/pdf_file/0013/30046/AFM_2012_120.pdf)
- Croxson & Reade (2014), [Information and Efficiency: Goal Arrival in Soccer Betting](https://scispace.com/pdf/information-and-efficiency-goal-arrival-in-soccer-betting-2oom4b4u7h.pdf)
- Forsythe et al. (1992), [Anatomy of an Experimental Political Stock Market](https://gwern.net/doc/statistics/prediction/election/1992-forsythe.pdf)
- Holzknecht, Huber, Kirchler & Neugebauer (2025), [Speculating in zero-value assets: The greater fool game experiment](https://orbilu.uni.lu/bitstream/10993/66085/1/Greater%20Fool%202025%201-s2.0-S0014292125002302-main.pdf)
- Kanoria, Ma, Sethi & Sirolly (2025), Polymarket wash-trading study, [reported by Fortune](https://fortune.com/2025/11/07/polymarket-wash-trading-inflated-prediction-markets-columbia-research/)
- Le (2026), [Decomposing Crowd Wisdom](https://arxiv.org/pdf/2602.19520)
- Page (2012), ['It ain't over till it's over': Yogi Berra bias on prediction markets](https://ideas.repec.org/a/taf/applec/44y2012i1p81-92.html)
- Page & Clemen (2013), [Do Prediction Markets Produce Well-Calibrated Probability Forecasts?](https://people.duke.edu/~clemen/bio/Published%20Papers/45.PredictionMarkets-Page&Clemen-EJ-2013.pdf)
- Rothschild & Sethi, [The Romney Whale](https://rajivsethi.substack.com/p/the-romney-whale-13-09-26)
- Smith, Suchanek & Williams (1988), [Bubbles, Crashes, and Endogenous Expectations](https://ideas.repec.org/a/ecm/emetrp/v56y1988i5p1119-51.html)
- Whelan (2026), [Agreeing to Disagree: The Economics of Betting Exchanges](https://www.karlwhelan.com/Papers/Betfair.pdf)
- Zitzewitz (2026), [Limits to Arbitrage and Prediction Market Efficiency: the Case of PredictIt](https://www.nber.org/papers/w35845)
