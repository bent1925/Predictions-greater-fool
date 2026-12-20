# Replication package: "Time-to-Expiry in Prediction Market Calibration: ex ante vs. ex post"

Benjamin Thompson, December 2026.

## What is here

| File | What it is |
|---|---|
| `paper/main.pdf`, `paper/main.tex`, `paper/refs.bib` | The paper and its LaTeX source |
| `data/timing_paper_per_game_data.json.gz` | Per-game data behind every table (3,187 games) |
| `reproduce_tables.py` | Rebuilds Tables 1, 2 and 3 from the data file. Python 3, standard library only |
| `pull_code/trade_level_rebuild.js` | Lists the Kalshi markets, matches them to ESPN games, downloads every trade, and builds the per-team data used in Table 3 |
| `pull_code/main_results_one_run.js` | Downloads the trades for Tables 1 and 2 in one pass and sorts them into the three time windows |
| `pull_code/table3_one_run.js` | The few lines that compute Table 3, with the results |

## Rebuilding the tables (about 10 seconds)

```
python reproduce_tables.py data/timing_paper_per_game_data.json.gz
```

This prints every number in Tables 1, 2 and 3. The confidence intervals use the same random number generator and seeds as the original code, so they match the paper exactly.

## What the data file contains

One record per game. Raw trades are not included (about 58 million of them), but every number in the paper can be computed from these summaries.

- `e`: Kalshi event ticker. `lg`: league (NBA, NHL, MLB, CBB = NCAA men's Division I basketball). `set`: `MO` = games whose market closed March 1 to May 15, 2026 (Moshrefi's period); `CB` = college games, November 3 to December 10, 2026.
- `espn`: the ESPN event id used for the game clock. `close`: Kalshi market close time. `final_play`: time of ESPN's final play (both Unix seconds).
- `bins`: trade counts by time window and price, as `[window, price in cents, trades, trades that paid out, contracts, contracts that paid out]`.
  - Window 4: the last 10 minutes before the market closed (epTTE, Moshrefi's measure).
  - Window 3: the last 5:00 of regulation on the game clock, or the whole 9th inning in MLB (eaTTE). Overtime and extra innings are excluded.
  - Window 0: the last 1:00 of regulation, or the bottom of the 9th in MLB.
- `sides`: one entry per team contract. `won` is 1 if that team won. Over that team's trades priced 3 to 20 cents during the final stretch: `fs_price_sum` is the sum of contracts times price, `fs_contracts` is the number of contracts, and `fs_in_window` is 1 if any of those trades were also in the last 10 minutes before the market closed.

## Re-pulling the raw data from scratch

All sources are public and need no account.

- Kalshi trades: `https://api.elections.kalshi.com/trade-api/v2/historical/trades?ticker=...&min_ts=...&max_ts=...` (settled markets) and `/markets/trades` (recent markets, used for college games). Market lists come from `/historical/markets?series_ticker=KXNBAGAME` (also `KXNHLGAME`, `KXMLBGAME`) and `/markets?series_ticker=KXNCAAMBGAME`.
- ESPN game clock: `https://site.api.espn.com/apis/site/v2/sports/{basketball/nba | hockey/nhl | baseball/mlb | basketball/mens-college-basketball}/summary?event=ID`. Each play has a real-world timestamp (`wallclock`), the period, and the game clock.
- Games are matched on league, both team codes, and scheduled start time.

The pull code is JavaScript because it was run from a web browser, but it only makes plain web requests and can be ported to Python directly. The live Kalshi trades endpoint is rate limited, so the code waits about a quarter of a second between requests.
