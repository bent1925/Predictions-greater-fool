"""Are far-out NBA spread and total lines on Kalshi overpriced before tip-off?

Two tests of the idea that platforms list longshot-heavy contracts:

1. Calibration by price: for every spread and total line, compare its pregame
   price with how often it actually paid out. Far-out lines are the cheap ones.
2. Ladder consistency: a game's spread (or total) ladder is a set of guesses
   about one number. Fit a bell curve to the middle lines and check whether
   the far lines are priced above what that curve implies.

Prices are the bid/ask midpoint from the last hourly candle before 22:00 UTC
(5pm ET) on game day, which is before tip-off for nearly every game.
No API key needed. Requires: requests, numpy, pandas, scipy.
"""
import time
from datetime import datetime, timezone

import numpy as np
import pandas as pd
import requests
from scipy.stats import norm

API = "https://api.elections.kalshi.com/trade-api/v2"
SERIES = ["KXNBASPREAD", "KXNBATOTAL"]
MIN_CLOSE = int(datetime(2026, 10, 1, tzinfo=timezone.utc).timestamp())
SAMPLE_EVERY = 6      # every 6th game keeps the run short; set to 1 for all games
MAX_SPREAD = 10       # cents; skip lines with a wider bid-ask gap
EDGES = [0, 3, 6, 10, 15, 20, 30, 40, 50]
MONTHS = {m: i + 1 for i, m in enumerate(
    "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split())}


def get(path, **params):
    for attempt in range(5):
        r = requests.get(f"{API}{path}", params=params, timeout=30)
        if r.status_code == 429:
            time.sleep(2 ** attempt)
            continue
        r.raise_for_status()
        return r.json()
    r.raise_for_status()


def settled_markets(series):
    rows, cursor = [], None
    while True:
        params = dict(series_ticker=series, status="settled", limit=1000,
                      min_close_ts=MIN_CLOSE)
        if cursor:
            params["cursor"] = cursor
        page = get("/markets", **params)
        for m in page["markets"]:
            if m["result"] in ("yes", "no"):
                rows.append(dict(series=series, event=m["event_ticker"],
                                 ticker=m["ticker"], strike=m["floor_strike"],
                                 won=int(m["result"] == "yes")))
        cursor = page.get("cursor")
        if not cursor or not page["markets"]:
            return pd.DataFrame(rows)


def game_day_22utc(event):
    """KXNBASPREAD-26NOV20HOUDEN -> 22:00 UTC on 2026-11-20."""
    code = event.split("-")[1]
    day = datetime(2000 + int(code[:2]), MONTHS[code[2:5]], int(code[5:7]), 22,
                   tzinfo=timezone.utc)
    return int(day.timestamp())


def pregame_prices(series, event):
    end = game_day_22utc(event)
    data = get(f"/series/{series}/events/{event}/candlesticks",
               start_ts=end - 3600, end_ts=end, period_interval=60)
    out = {}
    for ticker, candles in zip(data["market_tickers"], data["market_candlesticks"]):
        candles = [c for c in candles if c.get("yes_ask", {}).get("close_dollars")]
        if candles:
            c = candles[-1]
            bid = float(c["yes_bid"].get("close_dollars") or 0) * 100
            ask = float(c["yes_ask"]["close_dollars"]) * 100
            out[ticker] = (bid, ask)
    return out


def collect():
    markets = pd.concat([settled_markets(s) for s in SERIES])
    games = sorted(markets.event.str.split("-").str[1].unique(),
                   key=lambda e: (game_day_22utc("X-" + e), e))[::SAMPLE_EVERY]
    prices = {}
    for g in games:
        for s in SERIES:
            prices.update(pregame_prices(s, f"{s}-{g}"))
            time.sleep(0.1)
    markets = markets[markets.ticker.isin(prices)].copy()
    markets["bid"] = markets.ticker.map(lambda t: prices[t][0])
    markets["ask"] = markets.ticker.map(lambda t: prices[t][1])
    markets["game"] = markets.event.str.split("-").str[1]
    return markets[(markets.ask > 0) & (markets.ask - markets.bid <= MAX_SPREAD)]


def cheap_side(df):
    """Express every line from the side priced under 50 cents."""
    mid = (df.bid + df.ask) / 2
    flip = mid >= 50
    return pd.DataFrame(dict(
        game=df.game, series=df.series,
        price=np.where(flip, 100 - mid, mid),
        paid_ask=np.where(flip, 100 - df.bid, df.ask),
        won=np.where(flip, 1 - df.won, df.won)))


def test1_calibration(df, n_boot=400, seed=7):
    obs = cheap_side(df)
    obs["bin"] = pd.cut(obs.price, EDGES, right=False)
    table = obs.groupby("bin", observed=True).agg(
        avg_price=("price", "mean"), avg_ask=("paid_ask", "mean"),
        win_rate=("won", "mean"), lines=("won", "size"))
    table["win_rate"] *= 100
    rng = np.random.default_rng(seed)
    groups = dict(tuple(obs.groupby("game")))
    ids = list(groups)
    boots = []
    for _ in range(n_boot):
        sample = pd.concat([groups[i] for i in rng.choice(ids, len(ids))])
        boots.append(sample.groupby("bin", observed=True).won.mean() * 100)
    boots = pd.concat(boots, axis=1)
    table["low"] = boots.quantile(0.025, axis=1)
    table["high"] = boots.quantile(0.975, axis=1)
    return table.round(1)


def test2_ladder(df):
    """Fit a bell curve to each game's middle lines, compare with far lines."""
    rows = []
    for (series, game), g in df.groupby(["series", "game"]):
        mid = (g.bid + g.ask) / 200          # probability the line pays
        if series == "KXNBASPREAD":
            away = game[7:10]
            team = g.ticker.str.split("-").str[-1].str.rstrip("0123456789")
            # threshold on (away score - home score), and P(that margin > threshold)
            thr = np.where(team == away, g.strike, -g.strike)
            q = np.where(team == away, mid, 1 - mid)
        else:
            thr, q = g.strike.values, mid.values
        thr, q = np.asarray(thr, float), np.asarray(q, float)
        middle = (q >= 0.2) & (q <= 0.8)
        if middle.sum() < 3:
            continue
        slope, intercept = np.polyfit(thr[middle], norm.ppf(q[middle]), 1)
        if slope >= 0:
            continue
        sigma = -1 / slope
        mu = intercept * sigma
        implied = 1 - norm.cdf((thr - mu) / sigma)
        cheap = q < 0.5
        rows.append(pd.DataFrame(dict(
            series=series, sigma=sigma,
            price=np.where(cheap, q, 1 - q) * 100,
            bell_curve=np.where(cheap, implied, 1 - implied) * 100)))
    out = pd.concat(rows)
    out["bin"] = pd.cut(out.price, [0, 3, 6, 10, 15, 20, 30, 50], right=False)
    table = out.groupby(["series", "bin"], observed=True)[["price", "bell_curve"]].mean()
    return table.round(1), out.groupby("series").sigma.median().round(1)


if __name__ == "__main__":
    df = collect()
    print(f"{df.game.nunique()} games, {len(df)} lines")
    print("\nTest 1: pregame price vs how often the cheap side paid out\n",
          test1_calibration(df))
    for s in SERIES:
        print(f"\n{s}\n", test1_calibration(df[df.series == s]))
    table, sigma = test2_ladder(df)
    print("\nTest 2: far-line prices vs a bell curve fit to the middle lines\n", table)
    print("\nMedian bell-curve width (points)\n", sigma)
