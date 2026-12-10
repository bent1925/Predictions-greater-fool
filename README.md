# Prediction market odds: where the price isn't the probability

An essay on when prediction market prices stop matching real-world chances, with an original look at Kalshi NBA game markets.

The short version: in the first part of NBA games, Kalshi prices line up closely with how often teams actually win. Late in games, cheap underdog contracts win less often than their price says. Contracts around 7¢ won 3.2% of the time, and contracts around 25¢ won 20.2% (404 games, Oct 4 to Dec 7, 2026).

## Files

| File | What it is |
| --- | --- |
| `prediction-market-odds.md` | The essay, ready to post |
| `nba_longshot_calibration.png` | The chart the essay uses |
| `kalshi_nba_calibration.py` | Script that rebuilds the chart from Kalshi's public API |
| `kalshi_nba_ladder_tests.py` | Tests whether far-out pregame spread and total lines are overpriced (research branch) |

## Run the analysis

```bash
pip install requests pandas numpy matplotlib
python kalshi_nba_calibration.py
```

The script needs no API key. It prints the early and late tables and saves `nba_longshot_calibration.png`. Kalshi keeps settling new games, so your numbers will shift a little from the essay's.
