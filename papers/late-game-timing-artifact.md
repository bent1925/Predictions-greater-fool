# Are sports prediction markets badly wrong at the end of games, or is it the way we measure "the end"?

*December 2026. A replication and comment on Moshrefi, "Prices, Probabilities, and Parlays" ([arXiv 2607.14430](https://arxiv.org/html/2607.14430v1#S4)).*

## Summary in plain words

A recent paper by Moshrefi studies Kalshi, a US exchange where people bet on events by buying contracts. It reports that in NBA, NHL and MLB games, prices in the last few minutes before trading stops are badly off. Teams that look like long shots (for example, priced at 10 cents, meaning the market says they have about a 10% chance) win much less often than their price says.

This note argues that most of that result comes from how "the last few minutes" was defined, not from traders suddenly getting things wrong. The paper measures time by counting backward from the moment the exchange stopped trading, which comes after the game has ended. We show that counting backward from the end of a game has a hidden problem: it systematically leaves out the long shots that came back and won. A comeback makes the game last longer in real time (fouls, timeouts, overtime, an extra half-inning), so the moment when the comeback team was still cheap gets pushed out of the "last 10 minutes." The long shots that remain in the window are mostly the ones that lost. So the long shots in that window look overpriced even if every price was fair when traders paid it.

When we instead measure time the way a trader watching the game would (the clock on the scoreboard, or the inning), the same trades in the same games look roughly correctly priced. In the last 5 minutes on the scoreboard, the long-shot error is not clearly different from zero in any of the three leagues, in Moshrefi's period or in 3,684 extra games. The NBA leans slightly toward overpricing long shots (about 2 points), and college basketball, which we added, has a real bias of about 3 points that is present all game, not only at the end.

Every number in this note is computed from individual trades: 24 million Kalshi trades in Moshrefi's period, each with its exact time to the second. We reproduce the paper's numbers closely before changing anything, so the difference is not a difference in data. The only thing we change is the clock.

Everything below explains each step, defines each term, and reports the checks that came out weaker than we expected as well as the ones that came out strongly.

## 1. Background

### 1.1 What a Kalshi sports contract is

For each game, Kalshi lists one contract per team, for example "Will the Lakers win?" A contract pays $1 if that team wins and $0 if it loses. People buy and sell these contracts with each other during the game. If a contract trades at 10 cents, the buyer pays 10 cents and gets $1 back if the team wins. Because the payout is $1, the price in cents can be read as the market's estimate of the chance the team wins, in percent. A 10-cent price says "about a 10% chance."

In this note a "long shot" or "cheap side" is a team whose contract trades between 3 and 20 cents, so the market gives it roughly a 3% to 20% chance to win. (We leave out prices under 3 cents because those are often stale quotes or rounding noise.)

### 1.2 How to tell whether prices are "right"

You cannot tell from a single game whether a 10-cent price was right: the team either won or lost. But over many games you can. If prices are right, then out of all the times a team traded at 10 cents, about 10% of those teams should go on to win. Checking this is called checking **calibration**.

A weather forecast is the usual analogy. A forecaster who says "10% chance of rain" is calibrated if it rains on about 10% of those days. If it only rains on 3% of those days, the forecaster is overstating the chance of rain.

We use two numbers to summarize calibration:

- **The long-shot gap.** Take every trade where a contract was priced between 3 and 20 cents. For each, compute "did it win (1 or 0)" minus "the price (as a fraction of a dollar)." Average these over trades, counting each trade once, and multiply by 100. The result is in percentage points. A gap of 0 means long shots won exactly as often as their prices said. A gap of −8 means they won 8 percentage points less often than their prices said: for example, contracts that cost an average of 10 cents won only 2% of the time. Equivalently, a buyer lost about 8 cents per contract on average.
- **The slope (called a "Platt slope" in the paper).** This summarizes calibration across all prices at once, not just the cheap ones. We fit a curve that predicts "did the team win" from the price (technically, a logistic regression of the win/loss outcome on the log-odds of the price). If prices are right, the fitted slope is 1. A slope above 1 means real outcomes are more lopsided than the prices: cheap teams win even less often than their price says and expensive teams win even more often. In the forecaster analogy, a slope above 1 is a forecaster who says "10%" when the real chance is 3%, and "90%" when the real chance is 97%: not confident enough. A slope of 2 is a large error; a slope of 4 or 5 is extreme.

Both numbers count each trade once, the way Moshrefi does. As a check, we also recompute them with each trade weighted by the number of contracts in it; Section 5 reports that this changes nothing important.

### 1.3 What Moshrefi found

Moshrefi groups trades by how many minutes remained until the market closed (when Kalshi stopped trading it), and computes the slope for each group. In the group closest to the close, the slope is 1.62 for the NBA, 4.56 for the NHL and 2.05 for MLB. Earlier in the game the slopes are near 1. The paper reads this as prices becoming badly miscalibrated in the final minutes, with long shots heavily overpriced.

### 1.4 Three different "clocks"

There are three different ways to say how late in a game a trade happened, and the whole note turns on the difference:

1. **Time before the exchange closed the market.** This is what Moshrefi uses. Kalshi closes a game's market after the game ends, sometimes a minute later, sometimes half an hour later. Measuring "minutes before close" therefore means counting backward from a moment that is only known once the game is over.
2. **Time before the game's final play.** Using ESPN's play-by-play records, which give the real-world time of each play, we know when the last play of each game happened. Counting backward from this has the same basic issue as counting back from the close: you only know when the final play is after it has happened.
3. **The game clock.** The time left on the scoreboard (for example, "3 minutes left in the 4th quarter") or the inning in baseball. A trader watching the game knows this at the moment they trade. It does not depend on how the game turns out.

## 2. Why counting backward from the end is a problem

### 2.1 A worked example

Take two NBA games. In both, with 3 minutes left on the game clock, one team is down by 8 points and its contract trades at 10 cents.

- **Game A: the trailing team loses.** The leading team runs out the clock. The last 3 minutes of game time take about 6 minutes of real time. The 10-cent trade happened about 6 real minutes before the final play.
- **Game B: the trailing team comes back and wins.** To catch up, it fouls on purpose to stop the clock, calls timeouts, and the game goes to overtime. The last 3 minutes of regulation plus a 5-minute overtime take about 25 minutes of real time. The 10-cent trade happened about 25 real minutes before the final play.

Now look only at trades in "the last 10 real minutes before the end." Game A's 10-cent trade is inside that window. Game B's 10-cent trade is not. If you repeat this over hundreds of games, the window collects the 10-cent trades from teams that lost and drops the ones from teams that came back. Inside the window, 10-cent teams will win far less than 10% of the time, even though at the moment those trades happened, 10 cents could have been a perfectly fair price.

### 2.2 The general point

This is called **selection**: the way the sample is chosen depends on the outcome being studied, so the sample gives a misleading answer. A standard example is judging how dangerous a sport is by only looking at the players who are still playing: the ones who got hurt and quit are missing, so the sport looks safer than it is. Here, the long shots who won are missing from the window, so long shots look worse than they were.

The game clock does not have this problem. "3 minutes left in the 4th quarter" happens at the same game moment whether or not the team later comes back. Both Game A's and Game B's 10-cent trades count as "3 minutes left."

### 2.3 A second, separate problem with the close time

Because Kalshi sometimes closes a market many minutes after the game ends, a window counted back from the close can also include trades made after the final whistle, when the result was already known. Those trades are not predictions at all. [Shah](https://ssrn.com/abstract=7658058) discusses the related problem of using the last traded price when the result may already be known, and [Kalshi's own calibration study](https://kalshi.com/research/publications/calibration) separates the real event time from the exchange close. This is a real issue, but it is separate from the selection problem in 2.1. Removing the after-the-game trades does not fix the selection problem, because the selection happens among trades made during play. Section 8 shows that, among long-shot trades, almost all of the trading in Moshrefi's window is from live play (with one exception in the NHL, which does not change the NHL result), so the after-the-game trades are not what drives the long-shot result.

## 3. Data and how we measure things

### 3.1 Sources

- **Kalshi trades.** Kalshi publishes a record of every individual trade in every market: the exact time (to the second), the price, and the number of contracts. We downloaded these from Kalshi's public data interface. For Moshrefi's period we downloaded every trade in each game market from about 4 hours before the scheduled start until the market closed: 24.0 million trades in all.
- **ESPN play-by-play.** For each game, ESPN publishes a list of plays. Each play has the real-world time it happened, the period or inning, and (for basketball and hockey) the game clock. We use this for four things: to know, for any trade, where the game was on the scoreboard at that second; to know when the final play happened; to find the live "checkpoint" moments used in Section 7; and to get each game's real start time.
- **Matching.** We matched each Kalshi game to its ESPN game using the league, the start time (within 20 minutes) and both teams' abbreviations. For 41 professional games whose Kalshi listing time was further off (mostly playoff games), we accepted a match within 12 hours as long as both teams agreed and only one ESPN game fit. College games were matched by team names.

An earlier draft of this note used Kalshi's one-minute summaries (the last trade price in each minute and the number of contracts traded in it; financial data providers call these "candles") instead of individual trades. Because this note is about timing, we redid every table with individual trades, which tell us exactly when each trade happened. The answers barely changed (Section 9.4), but the trade-level numbers are the ones reported here.

### 3.2 Samples

- **Main sample (Moshrefi's period).** Kalshi NBA, NHL and MLB game-winner markets that closed between March 1 and May 15, 2026, which is approximately the period Moshrefi studies. Kalshi listed 1,491 games; 1,482 matched to ESPN (406 NBA, 431 NHL and 645 MLB games). We do not have Moshrefi's exact game list or code, so our sample matches the original in period, leagues and method but is not guaranteed to be identical row by row. We have also not yet checked whether Moshrefi's sample includes playoff games in the same way ours does.
- **College basketball.** 1,676 men's college basketball games from November 3 to December 10, 2026 (9.6 million trades). This is not in Moshrefi's study; we added it as an extra league.
- **Extra games for the robustness checks (Section 9.5).** 3,684 more games: NBA and NHL from October 2025 through February 2026 (937 and 981 games) and MLB from May 16 to September 30, 2026 (1,766 games). For these we downloaded trades from 5 minutes before the final period (MLB: the 7th inning) until the market closed, which covers every window used in that section.

### 3.3 How trades are counted

Each trade counts once, whatever its size, as in Moshrefi's paper. A trade's price is the price at which it executed. Its position in the game is found by looking up, in ESPN's play-by-play, the last play at or before the second the trade happened. As a check we also weight each trade by its number of contracts.

### 3.4 Game periods we compare

- **Regulation** means the normal length of a game, without overtime: four quarters in the NBA, three periods in the NHL, two halves in college basketball, nine innings in MLB.
- **Final stretch** means the last 5 minutes on the game clock of regulation (NBA 4th quarter, NHL 3rd period, college 2nd half), or the 9th inning in MLB.
- **Rest of the final period** means the earlier part of that same quarter, period or half (in MLB, the 7th and 8th innings).
- **Earlier** means everything before that, including trading before the game started.
- Overtime and extra innings are kept separate throughout and are not included in "final stretch." Trades after ESPN's final play are also kept separate.

### 3.5 The ranges in brackets

Numbers in square brackets, like −7.7 [−9.1, −5.7], are 95% ranges that show how much the number could move by chance. We get them by "resampling games": we build a fake sample by drawing games at random from our list, with replacement, until it is the same size as the real list; recompute the number; repeat 200 times (2,000 times in the tests of Sections 7 and 8.3); and report the middle 95% of the results. We resample whole games rather than individual trades because trades in the same game are tied together: they all win or all lose together. If a range does not include zero, the number is unlikely to be zero just by chance. The ranges for different columns are computed separately, so they should not be used to judge whether two columns differ from each other; the paired test in Section 7 is built for that comparison.

## 4. Step one: reproducing Moshrefi's numbers

Before changing anything, we repeated Moshrefi's approach: group trades by minutes before the exchange closed the market, and compute the slope in each group.

| Minutes before the market closed | NBA | NHL | MLB | All three |
|---|---|---|---|---|
| 0 to 10 (Moshrefi: NBA 1.62, NHL 4.56, MLB 2.05) | 1.61 | 5.33 | 1.97 | 1.77 |
| 10 to 20 | 1.29 | 3.44 | 1.58 | 1.40 |
| 20 to 30 | 0.96 | 1.61 | 1.17 | 1.04 |
| 30 to 90 | 0.99 | 1.04 | 0.96 | 0.98 |
| More than 90 | 1.05 | 0.96 | 0.74 | 0.95 |
| Long-shot gap, 0 to 10 minutes | −7.5 | −9.0 | −7.7 | −7.7 |

How to read this: each cell is the slope for trades made that many minutes before Kalshi closed the market. In the last 10 minutes before close, our slopes are close to the published ones in all three leagues (Moshrefi labels this group by its midpoint, 5 minutes). Contracts priced 3 to 20 cents in that window won 7.5 to 9 percentage points less often than their prices said. Further back, 30 to 90 minutes before close, the slopes are near 1, which also matches the original pattern. The high slopes still visible 10 to 20 minutes before close in the NHL and MLB fit the fact that Kalshi often closed those markets well after the game ended (a median of 27 minutes in the NHL), so the end of play often falls in that group. So we start from the same result Moshrefi reports.

## 5. Step two: the same data on the game clock

Now we take the same trades and sort them by where the game was on the scoreboard when they happened.

| | Last 10 min before market close (Moshrefi's clock) | Final stretch of regulation (last 5 min; MLB 9th inning) | Rest of final period (MLB 7th–8th) | Everything earlier, including before the game |
|---|---|---|---|---|
| NBA, slope | 1.61 [1.21, 2.78] | 0.88 [0.64, 1.23] | 1.10 [0.85, 1.46] | 1.08 [0.86, 1.28] |
| NBA, long-shot gap | −7.5 [−9.7, −4.6] | +3.6 [−3.0, +10.6] | −0.5 [−5.8, +5.6] | −3.0 [−6.8, +1.1] |
| NHL, slope | 5.33 [2.80, 11.01] | 1.14 [0.88, 1.48] | 0.95 [0.75, 1.23] | 1.07 [0.89, 1.33] |
| NHL, long-shot gap | −9.0 [−10.2, −7.6] | −1.2 [−5.8, +5.0] | +0.4 [−4.9, +5.8] | −2.3 [−6.8, +1.7] |
| MLB, slope | 1.97 [1.48, 2.98] | 0.99 [0.81, 1.20] | 1.03 [0.89, 1.18] | 0.92 [0.77, 1.08] |
| MLB, long-shot gap | −7.7 [−9.8, −4.2] | −0.2 [−4.4, +4.6] | −0.5 [−3.2, +3.0] | −0.2 [−4.0, +3.4] |
| All three leagues, slope | 1.77 [1.42, 2.49] | 0.93 [0.75, 1.18] | 1.05 [0.91, 1.19] | 1.03 [0.90, 1.19] |
| All three leagues, long-shot gap | −7.7 [−9.1, −5.7] | +2.2 [−2.7, +7.1] | −0.3 [−2.8, +3.1] | −2.4 [−4.8, +0.8] |
| Games / trades in the column | 877 / 0.64 million | 1,479 / 3.1 million | 1,480 / 4.2 million | 1,482 / 15.7 million |

How to read this: the first column is Moshrefi's clock. The large slopes and the −7.5 to −9 point gaps are there. The second column covers the last 5 minutes of the game by the scoreboard, which is the "end of the game" as a trader would experience it. There, the slopes are close to 1 and the long-shot gaps are not clearly different from zero. Pooled across the three leagues, the slope is 0.93 in the final stretch versus 1.77 on Moshrefi's clock.

Things to keep in mind when reading this table:

- The columns do not contain the same trades or even exactly the same games. The pooled "Moshrefi's clock" column has trades from 877 games; the final-stretch column has trades from 1,479 games. That is because many games have no trades in the last 10 minutes before close (for example, if the market closed 30 minutes after the game ended). So this table on its own does not prove that the difference between columns comes from selection; Section 7 tests that directly.
- If each trade is weighted by the number of contracts in it instead of counted once, the pooled slope is 1.86 on Moshrefi's clock and 0.91 in the final stretch, the same picture.
- The ranges for the final stretch in single leagues are wide. For the NHL, the range still allows a gap as negative as −5.8 points. So we cannot say each league's final stretch is perfectly priced; we can say it does not show the large error that Moshrefi's clock shows.
- The "everything earlier" column shows a negative gap of about 2 to 3 points in the NBA and NHL. This is the ordinary long-shot bias: across many betting markets, long shots tend to be slightly overpriced throughout. That bias is not what Moshrefi's late-game result is about.

## 6. College basketball

College basketball was not in Moshrefi's paper. We added it to see whether the pattern holds in another league.

| | Last 10 min before market close | Final stretch (last 5 min of regulation) | Rest of 2nd half | Earlier |
|---|---|---|---|---|
| Slope | 1.64 [1.41, 2.00] | 1.15 [1.01, 1.33] | 1.18 [1.04, 1.34] | 1.05 [0.93, 1.19] |
| Long-shot gap | −6.2 [−8.1, −4.3] | −2.8 [−4.9, −0.7] | −2.8 [−5.0, −0.5] | −2.8 [−4.8, −0.6] |

How to read this: college basketball does have a real long-shot bias of about 3 points, and it shows up in every part of the game, not just at the end. In the final stretch, the gap (−2.8) is the same as earlier in the game (−2.8 in the rest of the 2nd half and before that). On Moshrefi's clock, the gap more than doubles to −6.2. So in college basketball, part of the late-game number is real (the bias that is there all game) and part of it appears to come from the clock. As with Section 5, this table compares different sets of trades, so it does not prove the extra amount is selection on its own. (Weighted by contracts, the gaps are −5.8 on Moshrefi's clock and −3.4 in the final stretch.)

College markets also closed very soon after games ended (median about 1 to 1.5 minutes), so after-the-game trading plays almost no role here.

## 7. The direct test: same prices, then apply the backward-counted window

### 7.1 Why this test is needed

Sections 5 and 6 compare different sets of trades in different columns. A skeptic could say the columns differ for some other reason (different games, different price mix). This test fixes the set of observations first, at a moment a trader can see live, and only then asks which of those observations a backward-counted window would keep. If the window keeps them based on how the game turned out, that is selection, shown directly.

### 7.2 How the test works

1. For each game, pick a moment defined by the scoreboard. The "early checkpoint" is the first play with 3:00 or less left in regulation (NBA 4th quarter, NHL 3rd period, college 2nd half), or the first play of the 9th inning in MLB. The "late checkpoint" is 1:00 left, or the start of the bottom of the 9th.
2. At that moment, see whether one team's contract was priced between 3 and 20 cents. Its price is the last trade at or before that play, if that trade is no more than 5 minutes old. Each game gives at most one observation. Each observation counts equally.
3. Compute the long-shot gap for all these observations. This tells us how well priced long shots were at a moment a trader could recognize live.
4. Then apply a backward-counted filter to the same observations: keep only those where the checkpoint was within 10 real minutes of ESPN's final play. Recompute the gap. (Section 7.5 repeats this with Moshrefi's exact filter, "within 10 minutes of the market close.")
5. Compare. Also count what share of the eventual winners and of the eventual losers the filter kept.

### 7.3 Results

Early checkpoint (3:00 left; top of the 9th):

| | All observations at the checkpoint | Kept by "within 10 min of the final play" | Share of eventual winners kept | Share of eventual losers kept | Change in the gap caused by the filter [95% range] |
|---|---|---|---|---|---|
| NBA | 89 games, 9 won, gap +0.5 | 38 games, 0 won, gap −8.0 | 0% | 48% | −8.5 [−14.8, −2.9] |
| NHL | 151 games, 16 won, gap +0.2 | 124 games, 2 won, gap −8.5 | 13% | 90% | −8.7 [−13.4, −4.4] |
| MLB | 288 games, 27 won, gap +0.3 | 101 games, 0 won, gap −8.5 | 0% | 39% | −8.8 [−12.1, −5.6] |
| College | 372 games, 29 won, gap −1.7 | 33 games, 1 won, gap −5.2 | 3% | 9% | −3.5 [−8.3, +3.1] |

Late checkpoint (1:00 left; bottom of the 9th):

| | All observations at the checkpoint | Kept by "within 10 min of the final play" | Share of eventual winners kept | Share of eventual losers kept | Change in the gap caused by the filter [95% range] |
|---|---|---|---|---|---|
| NBA | 59 games, 4 won, gap −2.4 | 45 games, 0 won, gap −8.6 | 0% | 82% | −6.2 [−13.0, −0.9] |
| NHL | 99 games, 7 won, gap −1.0 | 92 games, 1 won, gap −6.9 | 14% | 99% | −5.9 [−10.9, −1.8] |
| MLB | 139 games, 12 won, gap −0.7 | 104 games, 0 won, gap −9.4 | 0% | 82% | −8.7 [−13.7, −4.6] |
| College | 267 games, 16 won, gap −3.0 | 129 games, 1 won, gap −7.7 | 6% | 51% | −4.7 [−7.6, −2.0] |

The ranges here come from 2,000 resamples of games where both the filtered and unfiltered gaps are recomputed on the same resample, so they do measure the difference between the two.

### 7.4 What this shows

Read the NBA early-checkpoint row as an example. At 3:00 left, 89 games had a team priced between 3 and 20 cents. Nine of those teams came back and won. Their prices were about right overall: the gap is +0.5, close to zero. Then we keep only games where that 3:00 moment was within 10 real minutes of the final play. That keeps 38 games, and none of the 9 comebacks. The filter kept 48% of the teams that went on to lose and 0% of the teams that went on to win. The gap among the kept games is −8.0 points, about the size of the error on Moshrefi's clock, built entirely from prices that were fair when quoted.

The same thing happens in every professional league and at both checkpoints: the backward-counted window keeps most eventual losers and few or no eventual winners, and that alone moves the gap by about 6 to 9 points. College shows the same direction, more weakly (about 4 to 5 points, and not clearly different from zero at the early checkpoint).

The reason is the one in Section 2.1. A team that comes back makes the rest of the game take longer in real time: it fouls to stop the clock, calls timeouts, forces overtime, or in baseball the home team gets to bat in the bottom of the 9th. All of that pushes the comeback team's earlier cheap moment outside a window that counts back from the finish. It is not only overtime; ordinary late-game stoppages also do it.

### 7.5 Moshrefi's exact filter, and what this test does not show

**Moshrefi's exact filter.** We repeated the test keeping only checkpoints within 10 minutes of the market close, which is Moshrefi's exact window. Because Kalshi closed markets a median of 12 minutes after the final play in the NBA, 27 in the NHL, 7 in MLB and about 1 in college, this filter keeps few observations. But in every professional league and at both checkpoints, it kept none of the eventual winners, and it moved the gap by a similar amount:

| | Early checkpoint: kept (won), change in the gap [95% range] | Late checkpoint: kept (won), change in the gap [95% range] |
|---|---|---|
| NBA | 4 (0), −10.0 [−19.8, −1.9] | 10 (0), −6.4 [−13.1, −0.3] |
| NHL | 11 (0), −10.2 [−15.6, −5.3] | 12 (0), −5.2 [−11.0, −0.2] |
| MLB | 13 (0), −8.5 [−12.6, −4.4] | 17 (0), −10.4 [−16.2, −5.3] |
| College | 14 (1), +2.0 [−7.4, +18.3] | 93 (1), −4.8 [−7.9, −1.9] |

**What this does not show.**

- It does not show that late prices are perfectly calibrated. The checkpoint samples are small (59 to 288 games per professional row), and at the late checkpoint the professional gaps are −0.7 to −2.4.
- College basketball keeps a negative gap of about 2 to 3 points at the live checkpoints. That is the all-game bias from Section 6. At the early college checkpoint (3:00 left), the last 3 minutes of a college game usually take more than 10 real minutes, so the filter keeps only 33 games and the change in the gap (−3.5) is not clearly different from zero; Moshrefi's exact filter there keeps 14 games, including 1 winner, and shows no change.
- It does not show that every part of the pattern on Moshrefi's clock is selection.

### 7.6 Data checks for this test

No basketball or hockey play had a missing game clock. (Our code treats a missing clock as unknown instead of as 0:00, so a missing clock could not have put plays in the wrong place.) The random number generator used for the resampling is a standard, seeded one, so the results can be reproduced exactly.

## 8. Inside Moshrefi's exact window

Section 7 tests Moshrefi's exact window only on the few checkpoint observations that fall inside it. This section looks at Moshrefi's window directly, using all the trades in it.

### 8.1 What is in Moshrefi's window

We asked: of the long-shot trading (3 to 20 cents) in the last 10 minutes before the market closed, when in the game did it happen? (Shares are by number of contracts.)

- NBA: 56% in the last minute of regulation, 29% with 1 to 5 minutes left, 15% in overtime, none after the final play.
- NHL: 60% with 1 to 5 minutes left, 11% in the last minute, 28% after ESPN's final play.
- MLB: 80% in the 9th inning, 18% in extra innings, 2% after the final play.
- College: 67% in the last minute of regulation, 17% with 1 to 5 minutes left, 15% in overtime, 0.3% after the final play.

So in the NBA and MLB, Moshrefi's window is in practice "the last minutes of the games whose markets happened to close soon after they ended." The NHL is the exception. Its after-the-final-play long-shot trades come from 16 games, almost all decided in overtime, and 70% of them from one playoff game (Edmonton at Anaheim, April 26, 2026), where trading went on at around 10 cents for about 5 minutes after the overtime winner. All of these trades were on the team that lost. Dropping every after-the-final-play trade changes the NHL long-shot gap in Moshrefi's window only from −9.0 to −8.8, so these trades are not what drives the NHL result.

### 8.2 Does the closing delay depend on who won?

If Kalshi tended to close markets later when a long shot won, that alone could tilt Moshrefi's window. It does not appear to. For teams that traded at 3 to 20 cents in the final stretch, the median time between the final play and the market close was about the same whether that team went on to win or lose: NBA 9.5 vs 10.4 minutes, NHL 26.0 vs 27.4, MLB 7.9 vs 7.4, college 1.3 vs 1.4. The closing delay adds randomness to which games fall into Moshrefi's window, but not a tilt toward losers.

### 8.3 Which teams does Moshrefi's window keep?

We took every team that traded between 3 and 20 cents during the final stretch. For each, we took its average price over those trades (weighted by contracts; one observation per team, counted equally), whether it won, and whether any of its cheap final-stretch trades fell inside Moshrefi's window.

| | Teams cheap in the final stretch | Of those, eventual winners | Moshrefi's window keeps, of winners | Moshrefi's window keeps, of losers | Gap, all these teams | Gap, only the teams Moshrefi's window keeps | Difference [95% range] |
|---|---|---|---|---|---|---|---|
| NBA | 237 | 34 | 9% | 19% | +5.3 | −2.7 (42 teams, 3 won) | −8.0 [−15.2, −0.2] |
| NHL | 260 | 28 | 0% | 9% | +2.1 | −8.5 (21 teams, 0 won) | −10.6 [−14.3, −7.0] |
| MLB | 425 | 44 | 14% | 65% | +2.1 | −5.6 (254 teams, 6 won) | −7.7 [−10.4, −5.2] |
| College | 961 | 123 | 22% | 52% | +3.8 | −3.3 (465 teams, 27 won) | −7.0 [−9.0, −5.1] |

How to read this: across all teams that were cheap in the final stretch, long shots did not do worse than their prices said (the gaps are between 0 and +5 points). Moshrefi's window keeps losers at two to many times the rate of winners. The teams it keeps show gaps 7 to 11 points lower than all cheap final-stretch teams. A cheap team that comes back is no longer cheap by the time the game's last minutes arrive, and its comeback makes the game longer, so its cheap moments fall before Moshrefi's window opens. The NBA result is the weakest of the three: its range only just excludes zero.

## 9. Robustness checks

Before running any of these checks, we wrote down what result would count against our conclusion ([plan](timing-robustness-plan.md)). All results are reported below, including the ones that came out weaker than we expected.

### 9.1 A simulated market where prices are right by design

**The question.** If the selection story is right, counting back from the end should make long shots look overpriced even in a market where every price is exactly right. We cannot know the true probabilities in real games, but we can in a simulation.

**What we did.** We simulated many basketball games, with the score difference moving randomly over time, and many hockey games, with goals arriving at random. At every moment, each team's price was set to its exact true chance of winning given the score and the time left, so every price is fair by construction. We then added two real-world features, one at a time: overtime when the game is tied at the end of regulation, and a slower real-world clock in close games near the end (in real games, close finishes take longer because of fouls, timeouts and pulled goalies). Finally, we measured the long-shot gap two ways: in the last 10 real minutes before the end of each simulated game, and in the last 5 minutes of the game clock. ([code](../sim/timing_selection_sim.py))

| Setting | Gap in the last 10 real minutes before the end | Gap in the last 5 minutes of the game clock |
|---|---|---|
| Basketball, with overtime and slow close finishes | −3.9 | +0.1 |
| Basketball, overtime only | −0.9 | +0.5 |
| Basketball, slow close finishes only | −2.4 | −0.7 |
| Basketball, neither | +0.2 | +0.1 |
| Hockey, with overtime and slow close finishes | −2.8 | −0.3 |
| Hockey, overtime only | −4.3 | +0.6 |
| Hockey, slow close finishes only | +4.1 | −0.3 |
| Hockey, neither | +0.1 | +0.2 |

**What it shows.** With fair prices, the game-clock measure stays near zero in every setting, as it should. The backward-counted measure turns negative once comebacks take longer in real time than non-comebacks, even though no price is wrong. Our pre-written test for failure was "the backward-counted gap is smaller than 2 points in the realistic setting"; it was not met.

**Where it falls short.** The simulated gaps (about −3 to −4) are about half the size of the real ones (about −8), so our simple simulation does not explain the whole real effect. Real games have more ways for comebacks to stretch time than we built in. And in hockey, slow close finishes on their own push the gap the other way (+4.1), so the direction depends on which feature dominates. The simulation shows the mechanism is real; it does not pin down its exact size. (The simulation does not use Kalshi data, so it was not affected by the move to individual trades.)

### 9.2 Fake end times that have nothing to do with who won

**The question.** If the error on Moshrefi's clock comes from the link between "when the game ended" and "who won," then replacing each game's real end with a fake end time that has no link to the result should make the error disappear. If instead late-game prices are simply bad, the error should stay.

**What we did.** For each game, we made a fake end time: the game's actual start time plus the length of a randomly chosen other game from the same league. We then took the long-shot trades in the 10 minutes before that fake end and computed the long-shot gap. We repeated this 200 times with different random draws.

| League | Gap: 10 min before market close | Gap: 10 min before the real final play | Gap: 10 min before the fake end, middle draw [95% of draws] |
|---|---|---|---|
| NBA | −7.5 | −5.5 | +2.9 [−2.9, +10.1] |
| NHL | −9.0 | −8.0 | −0.6 [−3.9, +3.7] |
| MLB | −7.7 | −7.0 | −1.7 [−5.9, +2.3] |
| College | −6.2 | −6.5 | −3.1 [−5.3, −0.5] |

**What it shows.** In the three professional leagues, the fake-end windows show gaps near zero, and the real-end windows are outside the range of the fake ones. That is what we expect if the real-end error comes from the link to the outcome. College is different: the fake-end window is also negative (about −3), which fits the all-game long-shot bias college markets show (Section 6). In college, the real-end window adds about 3 points on top of that real bias.

**A mistake we fixed.** Our first version of this check did not let a fake end come after the real final play (it was capped there). That cap brings the real end back into the measurement, which defeats the purpose, so we dropped that version.

### 9.3 Does the error shrink for evenly matched teams?

**The question.** In a two-team game, the favorite's price is roughly 100 cents minus the long shot's price, so checking "are favorites underpriced?" just repeats the long-shot check and adds no new evidence. A better test: if the error comes from losing comebacks, it should be biggest for cheap teams (which need a comeback to win) and close to zero for teams priced near 50 cents (which do not need a comeback; they just need to win a close game).

**What we did.** For each team with trades in Moshrefi's window, we took its average price over those trades (weighted by contracts), grouped teams by that price, and computed the gap in each group. One observation per team, counted equally. The number of teams is in brackets.

| League | 3–10 cents | 10–20 cents | 20–40 cents | 40–60 cents |
|---|---|---|---|---|
| NBA | −5.2 (17) | −13.9 (7) | −27.7 (4) | −0.1 (2) |
| NHL | −6.1 (15) | −15.9 (10) | −25.9 (5) | none (0) |
| MLB | −5.7 (118) | −13.3 (45) | −25.6 (10) | +1.4 (4) |
| College | −5.9 (175) | −14.1 (92) | −25.5 (55) | −11.0 (13) |
| MLB, more games (Section 9.5) | −5.6 (431) | −14.0 (152) | −26.2 (44) | −5.8 (25) |

**What it shows.** Counting trades, very few teams average 40 to 60 cents in Moshrefi's window: by the last minutes before the close, most games are decided. So in Moshrefi's period this check has almost nothing to test. In the larger MLB sample, the 25 teams at 40 to 60 cents won 5.8 points less often than their prices said, and in college the 13 such teams won 11.0 points less often. Neither fits our prediction, although both groups are small. The 20-to-40-cent teams in the window almost all lost, which fits selection (a 30-cent team usually needs a comeback too) but is also small. This check only partly supports our explanation.

### 9.4 Individual trades versus one-minute summaries

**The question.** An earlier draft of this note used Kalshi's one-minute summaries (the last trade price in each minute, weighted by the contracts traded in that minute) instead of individual trades. Does the choice matter?

**What we found.** Very little. With one-minute summaries, the pooled slope in Moshrefi's period was 1.98 on Moshrefi's clock and 0.93 in the final stretch; with individual trades it is 1.77 and 0.93. The NHL slope on Moshrefi's clock moved from 4.10 to 5.33 and is now further from Moshrefi's 4.56 but within our range; the NBA and MLB slopes moved closer to Moshrefi's (1.61 vs 1.62; 1.97 vs 2.05). The direct test in Section 7 changed by at most a few points in any row and kept the same pattern in every row. The one result that weakened is the larger-sample final-stretch gap (Section 9.5): with one-minute summaries it was −1.0 [−2.7, −0.2]; with individual trades it is −0.3 [−1.8, +1.4].

### 9.5 More games

**The question.** Does the pattern hold outside the March to May 2026 period?

**What we did.** We repeated the main comparison on 3,684 games from other periods: NBA and NHL from October 2025 through February 2026 (937 and 981 games) and MLB from May 16 to September 30, 2026 (1,766 games).

| | Moshrefi's clock: slope | Moshrefi's clock: long-shot gap | Final stretch: slope | Final stretch: long-shot gap |
|---|---|---|---|---|
| NBA | 1.85 [1.26, 4.46] | −5.6 [−8.1, −1.7] | 1.12 [0.97, 1.33] | −2.1 [−5.1, +0.8] |
| NHL | 1.74 [1.02, 16.00] | −8.2 [−8.9, −1.9] | 0.87 [0.74, 1.05] | +1.3 [−2.3, +4.8] |
| MLB | 1.73 [1.51, 2.05] | −6.5 [−8.0, −5.0] | 0.97 [0.89, 1.09] | +0.9 [−1.5, +2.9] |
| All three | 1.74 [1.51, 2.09] | −6.4 [−7.9, −4.8] | 1.02 [0.93, 1.10] | −0.3 [−1.8, +1.4] |

**What it shows.** The same pattern: steep slopes and gaps of −5.6 to −8.2 on Moshrefi's clock, slopes near 1 and gaps not clearly different from zero on the game clock. Our pre-written failure test was "the pooled final-stretch gap's range lies entirely below −2"; it was not met. The NBA leans negative in the final stretch (−2.1), similar to the ordinary long-shot bias earlier in NBA games, but its range includes zero.

**Moshrefi's window is thinner in this period.** Kalshi closed markets later after the final play in these months (for cheap final-stretch teams, a median of about 15 minutes in the NBA and 30 to 33 in the NHL). So Moshrefi's window contains much less live play: only 345 NBA games and 111 NHL games have any trading in it, and the NHL column rests on just 616 long-shot trades, which is why its range is so wide. For the same reason, the Section 8.3 test tells us little for these two leagues (Moshrefi's window keeps 42 NBA teams and only 2 NHL teams). For MLB it repeats: Moshrefi's window keeps 21% of eventual winners vs 76% of eventual losers, and the teams it keeps show a gap 6.8 points [−8.2, −5.4] below all cheap final-stretch teams. Again the closing delay does not depend on who won (median for winners vs losers: NBA 14.6 vs 14.8 minutes, NHL 29.6 vs 33.2, MLB 6.0 vs 6.1).

**The direct test (Section 7) on these games.** This test counts back from the final play, not the market close, so it does not depend on Kalshi's closing delay. It repeats in all three leagues. At the early checkpoint (3:00 left; top of the 9th), cheap teams were about right overall (NBA −0.7, NHL +0.7, MLB +0.2, from 251, 399 and 857 games). The "within 10 minutes of the final play" filter kept winners at 19%, 23% and 0% and losers at 47%, 91% and 43%, and moved the gap by −3.5 [−7.1, 0.0], −6.9 [−9.7, −4.6] and −8.8 [−10.6, −6.9]. At the late checkpoint (1:00 left; bottom of the 9th), the filter moved the gap by −3.9 [−7.1, −1.0], −2.4 [−4.4, −0.7] and −5.8 [−8.4, −3.5]. One exception to "about right at the checkpoint": in the NBA at the late checkpoint, cheap teams were overpriced by 4.0 points (177 games, 9 won), which fits the slightly negative NBA final-stretch gap above.

### 9.6 What the checks add up to

The checks aimed at the explanation itself all point the same way. A window counted back from the end keeps losers and drops winners, even in a simulated market where every price is fair (9.1). The error goes away in the professional leagues when the end time is replaced with one that has no link to the result (9.2). Individual trades reproduce Moshrefi's published numbers on Moshrefi's own period (Section 4). And more games reproduce the pattern (9.5).

The weaker spots:

- The simulation produces only about half the real size.
- The 40-to-60-cent check has almost no teams to test in Moshrefi's period, and in the larger MLB sample and in college those teams also did worse than their prices (−5.8 with 25 teams; −11.0 with 13 teams).
- The NBA version of the winners-versus-losers test is weak: its range only just excludes zero in Moshrefi's period and includes zero in the larger sample.
- The NBA leans toward a small live-clock bias against long shots (about −2 in the final stretch with more games, −4.0 at 1:00 left), and college basketball has a real bias of about about 3 points throughout games.
- In the NHL, some of Moshrefi's window is after-the-game trading, mostly from one game; removing it does not change the NHL result.

So the best statement of the finding is: most of the late-game price error measured by counting back from the market close comes from which trades that window ends up including. What remains when you measure on the live game clock is at most a small bias toward long shots, similar to the bias seen earlier in games, not a late-game breakdown.

## 10. What this note does and does not cover

- Overtime and extra innings are kept separate from all "final stretch" numbers.
- This note does not test Moshrefi's results on parlays (combined bets on several outcomes), only Moshrefi's late-game calibration result.
- It does not test whether any of these prices could be traded profitably.
- Measuring Kalshi NBA calibration by the game clock is not new on its own: [Angelini and De Angelis (Figure 2)](https://arxiv.org/html/2606.07811v1#S5) already plot it by game-clock minutes remaining. What this note adds is showing that a window counted back from the finish changes the measured calibration of prices that were observed at the same live moment, and why.
- [Page (2012)](https://doi.org/10.1080/00036846.2010.498578) reports that late comebacks are overpriced in betting markets. We have not yet checked which clock that study used.

## Short glossary

- **Contract / price:** pays $1 if the team wins; the price in cents is the market's estimated chance of winning, in percent.
- **Trade:** one purchase between two traders, with an exact time, a price and a number of contracts.
- **Long shot, cheap side:** a team priced 3 to 20 cents.
- **Calibration:** whether things priced at X cents win about X% of the time.
- **Long-shot gap:** for 3-to-20-cent trades, the average of (won minus price), in percentage points. Negative means long shots won less often than their price said.
- **Slope (Platt slope):** a one-number summary of calibration across all prices. 1 means correctly priced on average; above 1 means cheap teams are overpriced and expensive teams underpriced.
- **Market close:** when Kalshi stopped trading a game's market, usually some minutes after the game ended.
- **Final play:** the last play of the game in ESPN's records, with its real-world time.
- **Game clock:** the time on the scoreboard, or the inning.
- **Final stretch:** the last 5 minutes of regulation on the game clock, or the 9th inning.
- **95% range:** how much a number could move by chance, from resampling games.
- **Selection:** when the way a sample is chosen depends on the outcome, which makes the sample misleading.

[Analysis code](../browser/trade_level_rebuild.js) · [Simulation code](../sim/timing_selection_sim.py) · [Saved results](../data/trade_level_rebuild.txt) · [Earlier one-minute-summary code and results](../browser/late_game_timing_artifact.js) · [Pre-written robustness plan](timing-robustness-plan.md)
