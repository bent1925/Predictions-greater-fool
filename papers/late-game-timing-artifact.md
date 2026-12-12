# Is late-game mispricing in sports prediction markets a timing artifact?

Dec 11, 2026. Draft note on Moshrefi, "Prices, Probabilities, and Parlays" (arXiv 2607.14430).

## Short answer

Mostly yes. Moshrefi finds that Kalshi sports prices go badly wrong in the last minutes of games: cheap teams win far less often than their price says, and the NHL is worst. I reproduce her numbers on her sample period. But her clock is "minutes until the market closes", and Kalshi closes a game market when the game ends. That clock uses information from the future. Re-sorting the same trades by the real game clock (from ESPN play-by-play), the late-game distortion disappears in the NBA, NHL and MLB. What's left is an ordinary, small longshot bias of about 3 to 4 cents that is there all game long, not a late-game spike. College basketball has a real bias of about 3 cents in the last minutes too, half the size her clock shows.

## Why her clock misleads

Picture checking every game "5 minutes before it ended". You can only find that moment after the game is over. If the trailing team had tied it, the game would have kept going (overtime, or the bottom of the 9th, or a longer finish), and "5 minutes before the end" would have landed later, at a point where the comeback team was no longer cheap. So the moments her clock picks leave out comebacks, and cheap sides look like they almost never win. It's like asking a forecaster how often it rained an hour before the storm ended: it always did, by definition.

A clock you can read while the game is on, such as "3 minutes left in the 4th quarter", doesn't have this problem.

## Data

- Kalshi moneyline markets (both teams of each game), Mar 1 to May 15, 2026, her sample period: 3,044 markets in the NBA, NHL and MLB. Prices are 1-minute candles with trades (the minute's last trade, weighted by contracts traded); she used individual trades.
- ESPN play-by-play, which records the time of day of every play, matched to 1,468 of those games (NBA 392, NHL 435, MLB 628 with play-by-play).
- More games: Kalshi men's college basketball, Nov 3 to Dec 10, 2026, 1,684 games matched to ESPN.
- Two measures: the Platt slope (1 means prices are right; above 1 means cheap sides are overpriced and expensive ones underpriced, her "step-like" curve), and "won minus price" for trades at 3 to 20 cents, in cents. Ranges are 95% from resampling games.

## 1. Her result reproduces

| Last 10 minutes before close | Her Platt slope (5-min bucket) | Our Platt slope | Cheap trades, won minus price |
|---|---|---|---|
| NBA | 1.62 | 1.75 | -7.2c |
| NHL | 4.56 | 5.07 | -10.2c |
| MLB | 2.05 | 2.08 | -7.6c |

From 30 to 90 minutes before close, all three slopes are about 1.0, as she also finds.

## 2. Same trades, real game clock

| | Her clock: last 10 min before close | Real clock: last 5 min of regulation (MLB: 9th inning) | Real clock: rest of the final period (MLB: 7th-8th) | Earlier in the game |
|---|---|---|---|---|
| NBA, slope | 1.82 [1.35, 4.94] | 0.88 [0.64, 1.23] | 1.14 [0.87, 1.38] | 1.16 |
| NBA, cheap won minus price | -7.8c [-9.7, -5.9] | +4.1c [-2.8, +12.5] | -1.0c [-5.1, +5.6] | -4.0c [-6.7, -0.5] |
| NHL, slope | 4.10 [2.20, 7.96] | 1.14 [0.89, 1.53] | 0.99 [0.79, 1.20] | 1.17 |
| NHL, cheap won minus price | -8.9c [-10.8, -7.5] | -0.5c [-7.0, +7.0] | +1.4c [-3.3, +7.6] | -4.0c [-8.1, -1.2] |
| MLB, slope | 2.27 [1.82, 3.56] | 1.05 [0.86, 1.25] | 1.07 [0.95, 1.28] | 0.97 |
| MLB, cheap won minus price | -8.0c [-9.5, -6.3] | -1.0c [-4.0, +3.2] | -1.0c [-3.8, +2.2] | -0.9c [-3.9, +1.9] |
| All three, slope | 1.98 [1.73, 2.81] | 0.93 [0.68, 1.06] | 1.10 [0.93, 1.32] | |

(First column uses games matched to ESPN, so it differs slightly from table 1.)

On the real clock, the slope is about 1 and cheap sides are not overpriced at the end of games. Counting each trade-minute equally instead of by contracts gives the same picture: -7.6c on her clock, -0.4c in the last 5 minutes of regulation.

Some of her last-10-minute trades happen after the game is over (after ESPN's final play): 8% of contracts in the NBA, 32% in the NHL, 42% in MLB. Those are at 1 to 2 cents or 98 to 99, so they barely affect the cheap-side numbers, but they are a second, separate problem with timing from the close (the one Shah, SSRN 7658058, points out).

## 3. College basketball

| | Her clock: last 10 min | Last 5 min of regulation | Rest of 2nd half | Earlier |
|---|---|---|---|---|
| Slope | 1.78 [1.39, 2.02] | 1.19 [1.03, 1.35] | 1.26 [1.20, 1.52] | 1.09 |
| Cheap won minus price | -6.6c [-8.2, -3.2] | -3.3c [-5.0, -0.8] | -3.4c [-6.4, -2.8] | -3.0c [-5.2, -1.0] |

College basketball does have real mispricing, but it's about 3 cents through the whole game, not a late spike. Her clock doubles it.

## What this means

- The finding "prices break down in the final minutes" is mostly made by the clock, not by traders. On a clock traders can see, late-game prices are about as accurate as mid-game prices.
- There is a modest ordinary longshot bias (cheap sides lose about 3 to 4 cents) in the NBA, NHL and college basketball, all game long. That fits the general Kalshi findings of Bürgi, Deng and Whelan.
- The NHL's extreme slope in her paper fits the artifact: 20% of NHL games go to overtime and a tie sends the game on, which is exactly when timing from the end hides comebacks.
- Her parlay results are unaffected.
- No trading edge: buying the favorite at fixed game-clock moments doesn't beat fees (see late-game-fade-profit.md).

## Limits

- Minute candles, not individual trades; the replication still matches her slopes closely.
- Contract-weighted cheap-side numbers in the last 5 minutes are noisy (a few big games dominate), so the ranges there are wide. The slopes and the unweighted numbers tell the same story.
- 54 of her-period games (4%) didn't match to ESPN.
- NHL overtime (96 games) shows cheap sides overpriced by 12c [-16.6, -6.9], on few contracts; this includes shootouts and is worth a separate look.

Code: browser/late_game_timing_artifact.js. Results: data/late_game_timing_artifact.json.
