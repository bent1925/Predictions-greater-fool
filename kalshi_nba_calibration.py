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
