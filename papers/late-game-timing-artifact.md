# Does the choice of clock explain late-game miscalibration in sports prediction markets?

*December 2026 · Replication note on [Moshrefi, “Prices, Probabilities, and Parlays”](https://arxiv.org/html/2607.14430v1#S4)*

## Main finding

The estimated breakdown in calibration is much larger when “late” is defined by exchange close. In Kalshi NBA, NHL and MLB moneylines, a candle-based reconstruction recovers Moshrefi’s large distortion in the last ten minutes before exchange close. In the sample with ESPN play-by-play, contracts priced from 3¢ to 20¢ win about 8 percentage points less often than their prices imply in that window. In the final regulation window defined by the game clock or inning, the gaps are substantially smaller and imprecisely estimated. Men’s college basketball still shows a negative gap in the final regulation window, but the point estimate is similar to those in earlier bins.

These comparisons weaken the interpretation that prices suddenly become less reliable at a point traders can identify live. On their own they do not separate selection from other differences between windows, such as the mix of games and prices. A paired test (Section 4) does: holding prices fixed at a live checkpoint, a window counted back from the actual finish keeps most eventual losers and almost no eventual winners, and that selection alone produces a gap of about −8 points from prices that were within about 1 to 3 points of right when quoted. Section 5 shows the same for the exchange-close window itself: its cheap volume is almost all live play in the final minutes, closing delays do not differ by outcome, and among sides that were cheap in the final stretch (whose prices were about right overall) the window keeps losers at several times the rate of winners. This does not establish that late prices are well calibrated.

## Why the clock matters

Consider a team trading at 10¢ with three minutes left in regulation. If it ties the game and forces overtime, the trade moves farther from the eventual finish. The very same trade could fall inside the last ten wall-clock minutes in a game that ends in regulation but outside that window in a game that goes to overtime. Even if the 10¢ price was right when quoted, a sample built backward from the finish can underrepresent those comebacks. By contrast, three minutes left in regulation is a moment a trader can identify without knowing what happens next.

Exchange close can also lag the outcome. This creates a separate problem: a close-based window can include observations from after the final play. Removing those observations does not, by itself, address selection from counting backward from the actual finish. [Shah](https://ssrn.com/abstract=7658058) examines the problem of using last trades when the result may already be known; [Kalshi Research’s calibration study](https://kalshi.com/research/publications/calibration) also distinguishes actual event timing from exchange close. The question here is whether the near-close pattern appears when late-game observations are defined by information available during play.

## Data and measures

- **Professional leagues:** 3,044 Kalshi team-side moneyline markets from March 1 to May 15, 2026, approximately the original study window. The saved results report 1,468 ESPN matches and league-level play-by-play counts of 392 NBA, 435 NHL and 628 MLB games (1,455 total). Of the 1,468 matches, 1,461 have play-by-play and settled markets and 1,455 have trades in the final regulation bin; an audit found 2 wrong MLB matches. Exact regular-season and postseason coverage also needs to be checked against the original sample.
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

## 4. Paired test: same live prices, then the hindsight windows

The comparisons above use different observations in each column. This test holds the observations fixed. For each game, take the price of the side trading at 3¢–20¢ at a moment a trader can see live: the first play at or below 3:00 left in regulation (NBA 4th quarter, NHL 3rd period, college 2nd half) or the first play of the 9th inning in MLB ("early"), and again at 1:00 left or the start of the bottom of the 9th ("late"). The price is the last completed one-minute candle with a trade, ending at or before that play and at most five minutes old. One observation per game, unweighted. Then apply two backward-looking filters to those same observations: the checkpoint is within 10 wall-clock minutes of ESPN's final play, or within 10 minutes of exchange close.

| Early checkpoint | All checkpoint observations | Kept by "within 10 min of final play" | Winners kept | Losers kept | Change in gap [95% range] |
|---|---|---|---|---|---|
| NBA | 91 obs, 8 wins, gap −0.9 pp | 39 obs, 0 wins, gap −7.9 pp | 0% | 47% | −7.0 [−12.9, −1.7] |
| NHL | 159 obs, 16 wins, gap −0.6 pp | 132 obs, 2 wins, gap −8.9 pp | 13% | 91% | −8.3 [−12.8, −4.2] |
| MLB | 282 obs, 26 wins, gap 0.0 pp | 108 obs, 0 wins, gap −8.6 pp | 0% | 42% | −8.6 [−11.8, −5.3] |
| College | 377 obs, 26 wins, gap −2.9 pp | 43 obs, 0 wins, gap −7.1 pp | 0% | 12% | −4.3 [−6.9, −1.7] |

| Late checkpoint | All checkpoint observations | Kept by "within 10 min of final play" | Winners kept | Losers kept | Change in gap [95% range] |
|---|---|---|---|---|---|
| NBA | 59 obs, 5 wins, gap −1.2 pp | 42 obs, 0 wins, gap −9.6 pp | 0% | 78% | −8.3 [−16.1, −1.9] |
| NHL | 100 obs, 6 wins, gap −3.0 pp | 94 obs, 1 win, gap −7.8 pp | 17% | 99% | −4.8 [−9.7, −1.0] |
| MLB | 130 obs, 11 wins, gap −0.8 pp | 100 obs, 0 wins, gap −9.0 pp | 0% | 84% | −8.3 [−13.5, −3.7] |
| College | 267 obs, 15 wins, gap −3.4 pp | 134 obs, 1 win, gap −7.6 pp | 7% | 53% | −4.3 [−7.2, −1.8] |

Ranges come from 2,000 paired resamples of games (the filtered and unfiltered gaps are recomputed on the same resample).

At the live checkpoints, the professional-league gaps are within about 1 point of zero at the early checkpoint and between −0.8 and −3.0 points at the late one, on small samples. Applying the backward-looking filter to the same prices keeps most eventual losers and almost none of the eventual winners, and that alone moves the gap to about −8 to −10 points, close to the size of the close-time distortion in Table 1. The mechanism is not only overtime: a comeback usually makes the rest of the game take longer in real time (fouls, timeouts, a bottom of the 9th, overtime), which pushes the comeback team's earlier cheap price outside a window counted back from the finish.

The exchange-close filter points the same way (no eventual winner is kept in any professional league), but it keeps few observations, because exchange close came a median 12 minutes after the final play in the NBA, 27 in the NHL and 7 in MLB in this period (1 minute in college basketball). Kept observations: NBA 4 and 9, NHL 11 and 9, MLB 20 and 21 (early and late); college 20 and 99. So most of the close-time window's volume comes from the very end of games and after them, and this test can show the selection directly only for the final-play window.

What this shows: a window counted back from the finish keeps observations according to how the game turned out, and that selection by itself produces a gap of the size Moshrefi reports, using prices that were close to right when quoted. What it does not show: that every part of the close-time pattern is selection, or that late prices are well calibrated; the live-checkpoint samples are small (59 to 377 games per cell). College basketball keeps a negative gap of about 3 points at the live checkpoints.

Checks done for this version: no basketball or hockey plays had a missing game clock (the code now treats a missing clock as unknown rather than 0:00); the bootstrap uses a standard seeded generator (mulberry32); an audit of the ESPN matches found 2 wrong MLB matches out of 1,468 (the other one-code matches were spelling differences such as WAS/WSH and AZ/ARI), too few to affect the tables. Of the 1,468 matched professional games, 1,461 have play-by-play and settled markets, and 1,455 have trades in the final regulation bin.

## 5. Inside the exchange-close window

Section 4 could check the exchange-close window directly only on a handful of observations, because Kalshi closed these markets a median 12 (NBA), 27 (NHL), 7 (MLB) and 1.5 (college) minutes after the final play. This section looks at that window itself.

**What it contains.** Almost all of its 3¢–20¢ volume is from live play at the very end of games, not from after the final play: NBA 59% in the last minute of regulation, 33% with 1–5 minutes left, 8% overtime; NHL 93% with 1–5 minutes left; MLB 81% in the 9th inning and 15% in extra innings; college 62% in the last minute, 22% with 1–5 minutes left, 13% overtime. Under 1% comes from candles after the final play. So the window is, in practice, "the final minutes of the games that happened to close soon after they ended."

**Does closing late depend on the outcome?** No sign of it. For sides that traded at 3¢–20¢ in the final stretch (last 5 minutes of regulation, or the 9th inning), the median gap between the final play and exchange close is about the same whether that side went on to win or lose: NBA 8.4 vs 11.0 minutes, NHL 27.3 vs 27.4, MLB 8.3 vs 7.3, college 1.5 vs 1.5. The exchange's closing delay adds noise to which games enter the window, but not a tilt toward losers.

**Which of those sides does the window keep?** Same sides, same live prices (each side's average 3¢–20¢ price during the final stretch, one observation per side, unweighted):

| | Sides cheap in the final stretch | Eventual winners | Window keeps winners | Window keeps losers | Gap, all sides | Gap, sides the window keeps | Difference [95% range] |
|---|---|---|---|---|---|---|---|
| NBA | 195 | 19 | 0% | 15% | +0.7 pp | −9.0 pp (26 sides, 0 wins) | −9.7 [−14.1, −6.0] |
| NHL | 223 | 18 | 0% | 8% | −0.9 pp | −8.5 pp (17 sides, 0 wins) | −7.6 [−11.8, −4.1] |
| MLB | 362 | 29 | 10% | 59% | −0.1 pp | −6.6 pp (200 sides, 3 wins) | −6.5 [−9.2, −3.9] |
| College | 785 | 71 | 20% | 49% | 0.0 pp | −5.6 pp (364 sides, 14 wins) | −5.6 [−7.6, −3.5] |

Across all sides that were cheap in the final stretch, prices were about right (gaps within 1 point of zero). The exchange-close window keeps losers at several times the rate of winners, and the sides it keeps show gaps of about −6 to −9 points, the size of the distortion in Table 1. The reason: a cheap side that comes back is no longer cheap by the time the game's last minutes arrive, and its comeback stretches the game, so its cheap moments fall before the window opens.

(College basketball: weighted by contracts, as in Section 3, the final-stretch gap is −3.3 points; one observation per side, as here, it is 0.0. The weighted figure is pulled by a few heavily traded games.)

## 6. Robustness checks

These checks were written down, with what would count against the main finding, before any of them were run ([plan](timing-robustness-plan.md)). All results are reported, including the ones that came out weaker than expected.

**6a. Simulation with prices that are right by construction.** If the selection story is correct, a backward-counted window should create a negative gap even in a market where every price is exactly right. The simulation ([code](../sim/timing_selection_sim.py)) plays out basketball games as a random walk in the score margin and hockey games as random goals, prices each moment at the true win probability, and adds two real-world features one at a time: overtime when tied, and a slower wall clock in close finishes (fouls, timeouts, pulled goalies). Cheap-side gaps (3¢–20¢), in percentage points:

| Setting | Last 10 wall-clock min before the end | Last 5 min on the game clock |
|---|---|---|
| Basketball, overtime + slow close finishes | −3.9 | +0.1 |
| Basketball, overtime only | −0.9 | +0.5 |
| Basketball, slow close finishes only | −2.4 | −0.7 |
| Basketball, neither | +0.2 | +0.1 |
| Hockey, overtime + slow close finishes | −2.8 | −0.3 |
| Hockey, overtime only | −4.3 | +0.6 |
| Hockey, slow close finishes only | +4.1 | −0.3 |
| Hockey, neither | +0.1 | +0.2 |

With fair prices, the game-clock window stays near zero in every setting, and the backward-counted window turns negative once comebacks take longer than non-comebacks. The pre-set failure test (a gap smaller than 2 points in the realistic setting) is not met. Two caveats: the simulated gaps are about half the size of the observed ones (−3 to −4 versus −8), so these simple ingredients do not account for the whole distortion; and in hockey the slow-finish setting on its own pushes the gap the other way, so the direction depends on which ingredient dominates. The simulation shows the mechanism exists, not its exact size.

**6b. Placebo end times that do not depend on the result.** Replace each game's real end with a fake one: its start plus the length of a randomly chosen other game in the same league (200 draws), then count back 10 minutes. This keeps everything about the window except its link to the outcome. If late-game prices were simply bad, the fake window should show a gap close to the real one.

| League | Exchange-close window | Final-play window | Placebo window: median [95% of draws] |
|---|---|---|---|
| NBA | −7.8 | −5.7 | +2.6 [−3.2, +10.8] |
| NHL | −8.9 | −8.6 | 0.0 [−3.9, +8.4] |
| MLB | −8.0 | −7.7 | −1.6 [−5.7, +2.6] |
| College | −6.6 | −6.4 | −4.2 [−6.6, −1.4] |

In the three pro leagues the placebo gap is near zero and the real-end windows sit well outside the range of placebo draws. College is different: the placebo is also negative, consistent with the ordinary 3–4 point longshot bias college markets show all game (Section 3), so in college the real-end window adds about 2 points on top of a real bias. (A first version capped each fake end at the real final play; that cap brought the real end back in, so it was dropped. Its medians are in the saved results.)

**6c. Price-band profile.** In two-outcome games the favorite's price is one minus the longshot's, so "favorites look underpriced" is not separate evidence. Instead, the selection story predicts that the close-window distortion is largest for cheap sides and near zero for sides near 50¢, where a comeback is not needed to win. Per side, unweighted, in the exchange-close window:

| League | 3–10¢ | 10–20¢ | 20–40¢ | 40–60¢ |
|---|---|---|---|---|
| NBA | −5.1 (27) | −13.4 (10) | −5.8 (13) | +0.6 (12) |
| NHL | −6.4 (17) | −12.7 (9) | −30 (1) | −6.1 (21) |
| MLB | −4.6 (188) | −12.1 (99) | −21.6 (61) | −9.0 (23) |
| College | −4.5 (380) | −8.5 (248) | −6.9 (229) | −1.3 (180) |

(Number of sides in brackets.) The prediction holds for NBA and college but not for NHL and MLB, where 40–60¢ sides in the window also lost more than their prices implied. Those cells are small (21 and 23 sides), but this check only partly supports the selection story.

**6d. Every trade instead of one-minute candles.** The main tables give each one-minute candle its last price. Moshrefi uses individual executions, so all 8.3 million Kalshi executions in the same 1,461 games were pulled (from 5 minutes before the final period, or the 7th inning, to the earlier of close and 2 minutes after the final play) and weighted by trade count, as she does:

| | Her window (last 10 min before close): slope | gap | Live final stretch: slope | gap |
|---|---|---|---|---|
| NBA | 1.72 [1.24, 3.28] | −8.5 [−10.2, −6.8] | 0.87 [0.64, 1.19] | +4.2 [−2.4, +12.4] |
| NHL | 4.33 [2.49, 12.06] | −8.6 [−10.0, −7.2] | 1.13 [0.92, 1.44] | −1.7 [−5.9, +3.3] |
| MLB | 2.12 [1.61, 3.37] | −8.0 [−10.2, −5.0] | 1.01 [0.83, 1.23] | −0.5 [−4.2, +4.2] |
| Pooled | 1.91 [1.49, 2.92] | −8.3 [−9.7, −6.6] | 0.92 [0.77, 1.18] | +2.3 [−2.8, +6.9] |

The trade-level numbers match the candle-based ones closely, and the slopes in her window are close to her published 1.62 (NBA), 4.56 (NHL) and 2.05 (MLB). Contract weights give the same picture (pooled her window 1.96, final stretch 0.90). The pre-set failure test (pooled final-stretch range entirely below −3) is not met. Section 5's retention check on trades: the window keeps 9% of eventual winners vs 19% of losers in NBA (difference −7.6 [−15.0, +0.5], weaker than with candles), 0% vs 8% in NHL (−10.3 [−14.1, −6.7]) and 15% vs 65% in MLB (−7.2 [−9.9, −4.6]). One limitation: trades more than 2 minutes after the final play were not pulled, so her window is slightly truncated; Section 5 found under 1% of its cheap volume falls after the final play.

**6e. More games.** The same tests on 3,657 games outside her sample: the 2025–26 NBA and NHL regular seasons through February (932 and 976 games) and the 2026 MLB season from May 16 to September (1,749 games). ESPN games were matched only when both team codes agreed (3,682 of 3,716 events; the unmatched are mostly postponed games and doubleheaders).

| | Her window (last 10 min before close): slope | gap | Live final stretch: slope | gap |
|---|---|---|---|---|
| NBA | 1.70 [1.29, 3.00] | −4.3 [−8.4, +3.2] | 1.17 [1.00, 1.39] | −2.7 [−5.0, +1.5] |
| NHL | 5.03 [4.99, 15.16] | −8.8 [−9.1, −5.5] | 0.86 [0.72, 0.96] | +2.6 [−0.2, +7.5] |
| MLB | 1.82 [1.63, 2.13] | −6.8 [−7.9, −5.8] | 0.99 [0.93, 1.16] | +0.6 [−2.3, +2.4] |
| Pooled | 1.81 [1.71, 2.41] | −6.7 [−8.3, −6.2] | 1.07 [1.01, 1.15] | −1.0 [−2.7, −0.2] |

The pattern repeats: steep slopes and gaps of −4 to −9 in the close window, slopes near 1 on the live clock. The pre-set failure test (pooled final-stretch range entirely below −2) is not met. But with three times the games, the pooled live final-stretch gap is now distinguishable from zero: about −1 point, with NBA the most negative (−2.7). So late live prices are not perfectly calibrated; the claim that survives is that the live bias is small next to the close-window figure.

In this period Kalshi closed markets later after the final play (median 14 minutes in NBA and 33 in NHL, vs 12 and 27 in March–May), so her window catches much less live play: 359 NBA and only 118 NHL games have any trades in it, and the NHL figure rests on 614 candles. That also makes Section 5's retention test uninformative for these two leagues (the window keeps 26 NBA sides and 1 NHL side). For MLB it repeats: the window keeps 16% of eventual winners vs 71% of losers, and the kept sides' gap is −6.6 points [−8.2, −5.1] below all cheap final-stretch sides. Closing delay again does not depend on the outcome (median lag for winners vs losers: NBA 14.2 vs 14.8 minutes, NHL 32.8 vs 33.0, MLB 5.9 vs 6.1).

The paired test (Section 4), which counts back from the final play rather than from close and so does not depend on closing delays, repeats in all three leagues. At the early checkpoint (3:00 left; top of the 9th), cheap sides are about right overall (NBA −0.5, NHL +0.5, MLB +0.2 points), and the "within 10 minutes of the final play" window keeps winners at 19%, 23% and 0% versus losers at 48%, 91% and 46%, shifting the gap by −3.9 [−7.8, −0.3], −7.0 [−9.5, −4.6] and −8.8 [−10.8, −6.9]. One exception to "about right at the checkpoint": NBA sides at 1:00 left were overpriced by 5.4 points (182 sides, 8 wins), in line with the small negative NBA final-stretch gap above.

**What the checks add up to.** Every check that targets the mechanism points the same way: a window counted back from the end keeps losers and drops winners, even when prices are right by construction (6a), and the distortion vanishes when the end is replaced with one unrelated to the outcome (6b, pro leagues). Executions reproduce her published slopes on her own sample (6d), and more games reproduce the pattern (6e). The weaker spots, stated plainly: the simulation produces about half the observed size; the 40–60¢ bands in NHL and MLB do not behave as predicted; NBA retention is weaker on trades; and with the larger sample a small live late-game longshot bias (about 1 point pooled, about 3 in NBA, about 3–4 in college) is detectable. The finding is best stated as: most of the late-game distortion measured from exchange close comes from how the window selects observations, and what remains on a live clock is a small bias similar to the ordinary longshot bias, not a late-game breakdown.

## Scope

Overtime and extra innings are kept separate from the regulation estimates. This note does not test Moshrefi’s parlay results or whether the prices offer a tradable edge. Prior work already plots Kalshi NBA calibration by game-clock minutes remaining ([Angelini and De Angelis, Figure 2](https://arxiv.org/html/2606.07811v1#S5)), so the live-clock benchmark itself is not new; the contribution here is showing that a window counted back from the finish changes calibration for prices observed at the same live moment. [Page (2012)](https://doi.org/10.1080/00036846.2010.498578) reports late comeback overpricing; its clock definition has not yet been checked.

[Analysis code](../browser/late_game_timing_artifact.js) · [Saved results](../data/late_game_timing_artifact.json)
