# Does the choice of clock explain late-game miscalibration in sports prediction markets?

*December 2026 · Replication note on [Moshrefi, “Prices, Probabilities, and Parlays”](https://arxiv.org/html/2607.14430v1#S4)*

## Main finding

The estimated breakdown in calibration is much larger when “late” is defined by exchange close. In Kalshi NBA, NHL and MLB moneylines, a candle-based reconstruction recovers Moshrefi’s large distortion in the last ten minutes before exchange close. In the sample with ESPN play-by-play, contracts priced from 3¢ to 20¢ win about 8 percentage points less often than their prices imply in that window. In the final regulation window defined by the game clock or inning, the gaps are substantially smaller and imprecisely estimated. Men’s college basketball still shows a negative gap in the final regulation window, but the point estimate is similar to those in earlier bins.

These comparisons weaken the interpretation that prices suddenly become less reliable at a point traders can identify live. They do not establish that late prices are well calibrated. Nor do they separate selection from counting backward from other differences between windows, such as the mix of games and prices.

## Why the clock matters

Consider a team trading at 10¢ with three minutes left in regulation. If it ties the game and forces overtime, the trade moves farther from the eventual finish. The very same trade could fall inside the last ten wall-clock minutes in a game that ends in regulation but outside that window in a game that goes to overtime. Even if the 10¢ price was right when quoted, a sample built backward from the finish can underrepresent those comebacks. By contrast, three minutes left in regulation is a moment a trader can identify without knowing what happens next.

Exchange close can also lag the outcome. This creates a separate problem: a close-based window can include observations from after the final play. Removing those observations does not, by itself, address selection from counting backward from the actual finish. [Shah](https://ssrn.com/abstract=7658058) examines the problem of using last trades when the result may already be known; [Kalshi Research’s calibration study](https://kalshi.com/research/publications/calibration) also distinguishes actual event timing from exchange close. The question here is whether the near-close pattern appears when late-game observations are defined by information available during play.

## Data and measures

- **Professional leagues:** 3,044 Kalshi team-side moneyline markets from March 1 to May 15, 2026, approximately the original study window. The saved results report 1,468 ESPN matches and league-level play-by-play counts of 392 NBA, 435 NHL and 628 MLB games (1,455 total). The match-to-analysis exclusions need to be reconciled. Exact regular-season and postseason coverage also needs to be checked against the original sample.
- **College basketball:** A separate sample of 1,684 matched men’s games from November 3 to December 10, 2026. This is an extension, not part of the original study window.
- **Unit of observation:** A one-minute candle with positive volume, using its last execution price and weighting by the number of contracts traded in that minute. This assigns one price to the full candle volume; it is not the original study’s execution-level, trade-count-weighted estimator.
- **Calibration:** The longshot gap is 100 times the weighted mean of the win indicator minus the price in dollars, for candles priced at 3¢–20¢. A gap of −8 means outcomes won 8 percentage points less often than prices implied. The Platt slope comes from a logistic regression of the win indicator on the logit of price, with an intercept. Perfect calibration corresponds to a slope of one **and** an intercept of zero. Bracketed ranges are pointwise 95% intervals from 200 game bootstrap resamples, not intervals for differences between columns.

## 1. Approximate reconstruction on exchange-close time

| Last 10 minutes before close | Moshrefi’s Platt slope | Candle-based Platt slope | Longshot gap |
|---|---|---|---|
| NBA | 1.62 | 1.75 | -7.2 pp |
| NHL | 4.56 | 5.07 | -10.2 pp |
| MLB | 2.05 | 2.08 | -7.6 pp |

Both slope columns target the 0–10-minute window; Moshrefi labels it by its five-minute midpoint. From 30 to 90 minutes before close, the candle-based slopes are near one in all three leagues. The broad pattern is similar despite the different data and weighting.

## 2. Comparison on the ESPN game clock

| | Last 10 min before exchange close | Last 5 min of regulation (MLB: 9th inning) | Rest of final regulation period (MLB: 7th–8th innings) | Earlier bin (includes pregame) |
|---|---|---|---|---|
| NBA, slope | 1.82 [1.35, 4.94] | 0.88 [0.64, 1.23] | 1.14 [0.87, 1.38] | 1.16 |
| NBA, longshot gap | -7.8 pp [-9.7, -5.9] | +4.1 pp [-2.8, +12.5] | -1.0 pp [-5.1, +5.6] | -4.0 pp [-6.7, -0.5] |
| NHL, slope | 4.10 [2.20, 7.96] | 1.14 [0.89, 1.53] | 0.99 [0.79, 1.20] | 1.17 |
| NHL, longshot gap | -8.9 pp [-10.8, -7.5] | -0.5 pp [-7.0, +7.0] | +1.4 pp [-3.3, +7.6] | -4.0 pp [-8.1, -1.2] |
| MLB, slope | 2.27 [1.82, 3.56] | 1.05 [0.86, 1.25] | 1.07 [0.95, 1.28] | 0.97 |
| MLB, longshot gap | -8.0 pp [-9.5, -6.3] | -1.0 pp [-4.0, +3.2] | -1.0 pp [-3.8, +2.2] | -0.9 pp [-3.9, +1.9] |
| All three, slope | 1.98 [1.73, 2.81] | 0.93 [0.68, 1.06] | 1.10 [0.93, 1.32] | |

The close-time column here uses matched games, which is why it differs from Table 1. All columns use the same underlying candle data, but they do **not** contain the same observations or necessarily the same games. The pooled close-time bin has candles from 862 games; the pooled final regulation bin has candles from 1,455. In the latter bin, the pooled slope is 0.93 [0.68, 1.06], versus 1.98 [1.73, 2.81] near exchange close. Weighting each candle equally instead of by contract volume gives pooled longshot gaps of −7.6 points near exchange close and −0.4 points in the final regulation bin. The league-level final regulation intervals are wide; the NHL interval, for example, still allows a gap of −7 points.

In the close-time bin, 8% of NBA, 32% of NHL and 42% of MLB contract volume comes from candles whose **end timestamps** follow ESPN’s last recorded play. A candle that straddles the final play can contain executions from both sides of it, so these are not estimates of the exact share of trades executed after the result was known.

## 3. Men’s college basketball

| | Last 10 min before exchange close | Last 5 min of regulation | Rest of 2nd half | Earlier cutoff bin |
|---|---|---|---|---|
| Slope | 1.78 [1.39, 2.02] | 1.19 [1.03, 1.35] | 1.26 [1.20, 1.52] | 1.09 |
| Longshot gap | -6.6 pp [-8.2, -3.2] | -3.3 pp [-5.0, -0.8] | -3.4 pp [-6.4, -2.8] | -3.0 pp [-5.2, -1.0] |

The final regulation longshot gap is −3.3 points, close to the estimates in the rest of the second half and the earlier bin. This is evidence of a negative gap in several windows, not evidence that the gaps are identical. The close-based estimate is more negative, but the comparison does not hold the set of game states fixed.

## Testing the timing explanation

On a common sample of games, compare (1) the original exchange-close window, (2) a window anchored to the actual final play after excluding postgame and final-play-straddling candles, and (3) a checkpoint observable in real time, such as the first recorded play at or below 3:00 left in regulation, or a specified inning boundary in baseball. For the third comparison, use only completed candles available by the checkpoint and set a maximum price age in advance. Report how many games, candles and distinct longshot wins enter each window, show the price distributions, and bootstrap the differences jointly by game. As a direct check on the overtime mechanism, measure how often a longshot observation at the live checkpoint also falls inside the close-time window, separately for games that do and do not go to overtime. These tests are not part of the current results.

Before that rerun, treat basketball plays with missing game clocks as unknown rather than late: the current JavaScript can treat a null clock as zero in its cutoff comparison. Also validate the order and availability of play-by-play timestamps, and check sensitivity to one observation per game and to excluding candles that cross a clock boundary. Overtime and extra innings are separate from the regulation estimates. This note does not test Moshrefi’s parlay results or whether the prices offer a tradable edge.

[Analysis code](../browser/late_game_timing_artifact.js) · [Saved results](../data/late_game_timing_artifact.json)
