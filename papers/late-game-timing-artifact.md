# Are sports prediction markets badly wrong at the end of games, or is it the way we measure "the end"?

*December 2026. A replication and comment on Moshrefi, "Prices, Probabilities, and Parlays" ([arXiv 2607.14430](https://arxiv.org/html/2607.14430v1#S4)).*

## Summary in plain words

A recent paper by Moshrefi studies Kalshi, a US exchange where people bet on events by buying contracts. It reports that in NBA, NHL and MLB games, prices in the last few minutes before trading stops are badly off. Teams that look like long shots (for example, priced at 10 cents, meaning the market says they have about a 10% chance) win much less often than their price says.

This note argues that most of that result comes from how "the last few minutes" was defined, not from traders suddenly getting things wrong. The paper measures time by counting backward from the moment the exchange stopped trading, which comes after the game has ended. We show that counting backward from the end of a game has a hidden problem: it systematically leaves out the long shots that came back and won. A comeback makes the game last longer in real time (fouls, timeouts, overtime, an extra half-inning), so the moment when the comeback team was still cheap gets pushed out of the "last 10 minutes." The long shots that remain in the window are mostly the ones that lost. So the long shots in that window look overpriced even if every price was fair when traders paid it.

When we instead measure time the way a trader watching the game would (the clock on the scoreboard, or the inning), the same trades in the same games look roughly correctly priced. The price errors that remain on the live clock are small (about 1 percentage point on average across the three leagues, about 3 in the NBA), similar to a well-known small bias toward long shots that shows up throughout games, not a breakdown at the end.

We reproduce the paper's numbers closely before changing anything, so the difference is not a difference in data. The only thing we change is the clock.

Everything below explains each step, defines each term, and reports the checks that came out weaker than we expected as well as the ones that came out strongly.

## 1. Background

### 1.1 What a Kalshi sports contract is

For each game, Kalshi lists one contract per team, for example "Will the Lakers win?" A contract pays $1 if that team wins and $0 if it loses. People buy and sell these contracts with each other during the game. If a contract trades at 10 cents, the buyer pays 10 cents and gets $1 back if the team wins. Because the payout is $1, the price in cents can be read as the market's estimate of the chance the team wins, in percent. A 10-cent price says "about a 10% chance."

In this note a "long shot" or "cheap side" is a team whose contract trades between 3 and 20 cents, so the market gives it roughly a 3% to 20% chance to win. (We leave out prices under 3 cents because those are often stale quotes or rounding noise.)

### 1.2 How to tell whether prices are "right"

You cannot tell from a single game whether a 10-cent price was right: the team either won or lost. But over many games you can. If prices are right, then out of all the times a team traded at 10 cents, about 10% of those teams should go on to win. Checking this is called checking **calibration**.

A weather forecast is the usual analogy. A forecaster who says "10% chance of rain" is calibrated if it rains on about 10% of those days. If it only rains on 3% of those days, the forecaster is overstating the chance of rain.

We use two numbers to summarize calibration:

- **The long-shot gap.** Take every trade where a contract was priced between 3 and 20 cents. For each, compute "did it win (1 or 0)" minus "the price (as a fraction of a dollar)." Average these, weighting each trade by how many contracts changed hands, and multiply by 100. The result is in percentage points. A gap of 0 means long shots won exactly as often as their prices said. A gap of −8 means they won 8 percentage points less often than their prices said: for example, contracts that cost an average of 10 cents won only 2% of the time. Equivalently, a buyer lost about 8 cents per contract on average.
- **The slope (called a "Platt slope" in the paper).** This summarizes calibration across all prices at once, not just the cheap ones. We fit a curve that predicts "did the team win" from the price (technically, a logistic regression of the win/loss outcome on the log-odds of the price). If prices are right, the fitted slope is 1. A slope above 1 means real outcomes are more lopsided than the prices: cheap teams win even less often than their price says and expensive teams win even more often. In the forecaster analogy, a slope above 1 is a forecaster who says "10%" when the real chance is 3%, and "90%" when the real chance is 97%: not confident enough. A slope of 2 is a large error; a slope of 4 or 5 is extreme.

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

Because Kalshi sometimes closes a market many minutes after the game ends, a window counted back from the close can also include trades made after the final whistle, when the result was already known. Those trades are not predictions at all. [Shah](https://ssrn.com/abstract=7658058) discusses the related problem of using the last traded price when the result may already be known, and [Kalshi's own calibration study](https://kalshi.com/research/publications/calibration) separates the real event time from the exchange close. This is a real issue, but it is separate from the selection problem in 2.1. Removing the after-the-game trades does not fix the selection problem, because the selection happens among trades made during play. Section 8 shows that, among long-shot trades, almost all of the volume in Moshrefi's window is from live play, so the after-the-game trades are not what drives the long-shot result.

## 3. Data and how we measure things

### 3.1 Sources

- **Kalshi prices.** For each game market, Kalshi publishes, for every minute, the price of the last trade in that minute and the number of contracts traded in that minute. (Financial data providers call these one-minute summaries "candles," after candlestick charts. We call them **one-minute price snapshots** here.) We downloaded these from Kalshi's public data interface. In Section 9.4 we also downloaded every individual trade (8.3 million of them) to check that using one-minute snapshots did not change the answer. It did not.
- **ESPN play-by-play.** For each game, ESPN publishes a list of plays. Each play has the real-world time it happened, the period or inning, and (for basketball and hockey) the game clock. We use this to know, for any moment in real time, where the game was on the scoreboard, and when the final play happened.
- **Matching.** We matched each Kalshi game to its ESPN game using the league, the scheduled start time (within 20 minutes) and the team abbreviations.

### 3.2 Samples

- **Main sample (Moshrefi's period).** Kalshi NBA, NHL and MLB game-winner markets that closed between March 1 and May 15, 2026, which is approximately the period Moshrefi studies. That is 3,044 team contracts. 1,468 games matched to ESPN; 1,461 of those have both play-by-play and settled markets, and 1,455 had trading in the final stretch of regulation (defined below). By league: 392 NBA, 435 NHL and 628 MLB games. An audit of the matches found 2 wrong MLB matches out of 1,468, too few to affect any result. We do not have Moshrefi's exact game list or code, so our sample matches the original in period, leagues and method but is not guaranteed to be identical row by row. We have also not yet checked whether Moshrefi's sample includes playoff games in the same way ours does.
- **College basketball.** 1,684 men's college basketball games from November 3 to December 10, 2026. This is not in Moshrefi's study; we added it as an extra league.
- **Extra games for the robustness checks (Section 9.5).** 3,657 more games: NBA and NHL from October 2025 through February 2026, and MLB from May 16 to September 30, 2026.

### 3.3 How each trade-minute is treated

In the main tables, each one-minute snapshot with at least one trade counts as one observation. Its price is the last trade price in that minute, and its weight is the number of contracts traded in that minute. This means that all the contracts traded within a minute are treated as if they traded at that minute's last price. Moshrefi instead uses each individual trade and weights each trade equally. Section 9.4 repeats the analysis Moshrefi's way and finds the same results.

### 3.4 Game periods we compare

- **Regulation** means the normal length of a game, without overtime: four quarters in the NBA, three periods in the NHL, two halves in college basketball, nine innings in MLB.
- **Final stretch** means the last 5 minutes on the game clock of regulation (NBA 4th quarter, NHL 3rd period, college 2nd half), or the 9th inning in MLB.
- **Rest of the final period** means the earlier part of that same quarter, period or half (in MLB, the 7th and 8th innings).
- Overtime and extra innings are kept separate throughout and are not included in "final stretch."

### 3.5 The ranges in brackets

Numbers in square brackets, like −7.8 [−9.7, −5.9], are 95% ranges that show how much the number could move by chance. We get them by "resampling games": we build a fake sample by drawing games at random from our list, with replacement, until it is the same size as the real list; recompute the number; repeat 200 times (2,000 times in the paired test); and report the middle 95% of the results. We resample whole games rather than individual trades because trades in the same game are tied together: they all win or all lose together. If a range does not include zero, the number is unlikely to be zero just by chance. The ranges for different columns are computed separately, so they should not be used to judge whether two columns differ from each other; the paired test in Section 7 is built for that comparison.

## 4. Step one: reproducing Moshrefi's numbers

Before changing anything, we repeated Moshrefi's approach: group trades by minutes before the exchange closed the market, and compute the slope in the last 10 minutes before close.

| Last 10 minutes before the market closed | Moshrefi's slope | Our slope | Our long-shot gap |
|---|---|---|---|
| NBA | 1.62 | 1.75 | −7.2 points |
| NHL | 4.56 | 5.07 | −10.2 points |
| MLB | 2.05 | 2.08 | −7.6 points |

How to read this: in the last 10 minutes before close, our slopes are close to the published ones in all three leagues (Moshrefi labels this group by its midpoint, 5 minutes). Contracts priced 3 to 20 cents in that window won 7 to 10 percentage points less often than their prices said. Further back, 30 to 90 minutes before close, our slopes are near 1 in all three leagues, which also matches the original pattern. So we start from the same result Moshrefi reports.

## 5. Step two: the same data on the game clock

Now we take the same trades and sort them by where the game was on the scoreboard when they happened.

| | Last 10 min before market close (Moshrefi's clock) | Final stretch of regulation (last 5 min; MLB 9th inning) | Rest of final period (MLB 7th–8th) | Everything earlier, including before the game |
|---|---|---|---|---|
| NBA, slope | 1.82 [1.35, 4.94] | 0.88 [0.64, 1.23] | 1.14 [0.87, 1.38] | 1.16 |
| NBA, long-shot gap | −7.8 [−9.7, −5.9] | +4.1 [−2.8, +12.5] | −1.0 [−5.1, +5.6] | −4.0 [−6.7, −0.5] |
| NHL, slope | 4.10 [2.20, 7.96] | 1.14 [0.89, 1.53] | 0.99 [0.79, 1.20] | 1.17 |
| NHL, long-shot gap | −8.9 [−10.8, −7.5] | −0.5 [−7.0, +7.0] | +1.4 [−3.3, +7.6] | −4.0 [−8.1, −1.2] |
| MLB, slope | 2.27 [1.82, 3.56] | 1.05 [0.86, 1.25] | 1.07 [0.95, 1.28] | 0.97 |
| MLB, long-shot gap | −8.0 [−9.5, −6.3] | −1.0 [−4.0, +3.2] | −1.0 [−3.8, +2.2] | −0.9 [−3.9, +1.9] |
| All three leagues, slope | 1.98 [1.73, 2.81] | 0.93 [0.68, 1.06] | 1.10 [0.93, 1.32] | |

How to read this: the first column is Moshrefi's clock. The large slopes and the −8 to −9 point gaps are there. The second column covers the last 5 minutes of the game by the scoreboard, which is the "end of the game" as a trader would experience it. There, the slopes are close to 1 and the long-shot gaps are small and not clearly different from zero. Pooled across the three leagues, the slope is 0.93 in the final stretch versus 1.98 on Moshrefi's clock.

Things to keep in mind when reading this table:

- The first column here (1.82, 4.10, 2.27) differs slightly from Section 4 because here we only use games that matched to ESPN.
- The columns do not contain the same trades or even exactly the same games. The pooled "Moshrefi's clock" column has trades from 862 games; the pooled final-stretch column has trades from 1,455 games. That is because many games have no trades in the last 10 minutes before close (for example, if the market closed 30 minutes after the game ended). So this table on its own does not prove that the difference between columns comes from selection; Section 7 tests that directly.
- If each one-minute snapshot is counted equally instead of weighted by contracts traded, the pooled long-shot gap is −7.6 on Moshrefi's clock and −0.4 in the final stretch, the same picture.
- The ranges for the final stretch in single leagues are wide. For the NHL, the range still allows a gap as negative as −7 points. So we cannot say each league's final stretch is perfectly priced; we can say it does not show the large error that Moshrefi's clock shows.
- On Moshrefi's clock, some of the trading happens after the final play: by contracts traded, 8% (NBA), 32% (NHL) and 42% (MLB) of all volume in that window is in one-minute snapshots that end after ESPN's last play. Most of that after-the-game trading is at prices near 0 or 100 cents (the result is known), so it barely affects the long-shot numbers; Section 8 shows that under 1% of the 3-to-20-cent volume in Moshrefi's window is after the final play. (A snapshot that spans the final play can contain trades from before and after it, so these shares are approximate.)
- The "everything earlier" column shows a negative gap of about 4 points in the NBA and NHL. This is the ordinary long-shot bias: across many betting markets, long shots tend to be slightly overpriced throughout. That bias is not what Moshrefi's late-game result is about.

## 6. College basketball

College basketball was not in Moshrefi's paper. We added it to see whether the pattern holds in another league.

| | Last 10 min before market close | Final stretch (last 5 min of regulation) | Rest of 2nd half | Earlier |
|---|---|---|---|---|
| Slope | 1.78 [1.39, 2.02] | 1.19 [1.03, 1.35] | 1.26 [1.20, 1.52] | 1.09 |
| Long-shot gap | −6.6 [−8.2, −3.2] | −3.3 [−5.0, −0.8] | −3.4 [−6.4, −2.8] | −3.0 [−5.2, −1.0] |

How to read this: college basketball does have a real long-shot bias of about 3 points, and it shows up in every part of the game, not just at the end. In the final stretch, the gap (−3.3) is about the same as earlier in the game (−3.4, −3.0). On Moshrefi's clock, the gap roughly doubles to −6.6. So in college basketball, part of the late-game number is real (the bias that is there all game) and part of it appears to come from the clock. As with Section 5, this table compares different sets of trades, so it does not prove the extra amount is selection on its own.

College markets also closed very soon after games ended (median about 1 to 1.5 minutes), so after-the-game trading plays almost no role here.

## 7. The direct test: same prices, then apply the backward-counted window

### 7.1 Why this test is needed

Sections 5 and 6 compare different sets of trades in different columns. A skeptic could say the columns differ for some other reason (different games, different price mix). This test fixes the set of observations first, at a moment a trader can see live, and only then asks which of those observations a backward-counted window would keep. If the window keeps them based on how the game turned out, that is selection, shown directly.

### 7.2 How the test works

1. For each game, pick a moment defined by the scoreboard. The "early checkpoint" is the first play with 3:00 or less left in regulation (NBA 4th quarter, NHL 3rd period, college 2nd half), or the first play of the 9th inning in MLB. The "late checkpoint" is 1:00 left, or the start of the bottom of the 9th.
2. At that moment, see whether one team's contract was priced between 3 and 20 cents. To get its price, use the most recent one-minute snapshot with a trade that ended at or before that play and is no more than 5 minutes old. Each game gives at most one observation. Each observation counts equally.
3. Compute the long-shot gap for all these observations. This tells us how well priced long shots were at a moment a trader could recognize live.
4. Then apply the backward-counted filter to the same observations: keep only those where the checkpoint was within 10 real minutes of ESPN's final play. Recompute the gap.
5. Compare. Also count what share of the eventual winners and of the eventual losers the filter kept.

### 7.3 Results

Early checkpoint (3:00 left; top of the 9th):

| | All observations at the checkpoint | Kept by "within 10 min of the final play" | Share of eventual winners kept | Share of eventual losers kept | Change in the gap caused by the filter [95% range] |
|---|---|---|---|---|---|
| NBA | 91 games, 8 won, gap −0.9 | 39 games, 0 won, gap −7.9 | 0% | 47% | −7.0 [−12.9, −1.7] |
| NHL | 159 games, 16 won, gap −0.6 | 132 games, 2 won, gap −8.9 | 13% | 91% | −8.3 [−12.8, −4.2] |
| MLB | 282 games, 26 won, gap 0.0 | 108 games, 0 won, gap −8.6 | 0% | 42% | −8.6 [−11.8, −5.3] |
| College | 377 games, 26 won, gap −2.9 | 43 games, 0 won, gap −7.1 | 0% | 12% | −4.3 [−6.9, −1.7] |

Late checkpoint (1:00 left; bottom of the 9th):

| | All observations at the checkpoint | Kept by "within 10 min of the final play" | Share of eventual winners kept | Share of eventual losers kept | Change in the gap caused by the filter [95% range] |
|---|---|---|---|---|---|
| NBA | 59 games, 5 won, gap −1.2 | 42 games, 0 won, gap −9.6 | 0% | 78% | −8.3 [−16.1, −1.9] |
| NHL | 100 games, 6 won, gap −3.0 | 94 games, 1 won, gap −7.8 | 17% | 99% | −4.8 [−9.7, −1.0] |
| MLB | 130 games, 11 won, gap −0.8 | 100 games, 0 won, gap −9.0 | 0% | 84% | −8.3 [−13.5, −3.7] |
| College | 267 games, 15 won, gap −3.4 | 134 games, 1 won, gap −7.6 | 7% | 53% | −4.3 [−7.2, −1.8] |

The ranges here come from 2,000 resamples of games where both the filtered and unfiltered gaps are recomputed on the same resample, so they do measure the difference between the two.

### 7.4 What this shows

Read the NBA early-checkpoint row as an example. At 3:00 left, 91 games had a team priced between 3 and 20 cents. Eight of those teams came back and won. Their prices were about right overall: the gap is −0.9, close to zero. Then we keep only games where that 3:00 moment was within 10 real minutes of the final play. That keeps 39 games, and none of the 8 comebacks. The filter kept 47% of the teams that went on to lose and 0% of the teams that went on to win. The gap among the kept games is −7.9 points, about the size of the error on Moshrefi's clock, built entirely from prices that were fair when quoted.

The same thing happens in every league and at both checkpoints: the backward-counted window keeps most eventual losers and few or no eventual winners, and that alone moves the gap by about 4 to 9 points.

The reason is the one in Section 2.1. A team that comes back makes the rest of the game take longer in real time: it fouls to stop the clock, calls timeouts, forces overtime, or in baseball the home team gets to bat in the bottom of the 9th. All of that pushes the comeback team's earlier cheap moment outside a window that counts back from the finish. It is not only overtime; ordinary late-game stoppages also do it.

### 7.5 What this does not show

- It does not show that late prices are perfectly calibrated. The checkpoint samples are small (59 to 377 games per row), and at the late checkpoint the professional gaps range from −0.8 to −3.0.
- College basketball keeps a negative gap of about 3 points at the live checkpoints. That is the all-game bias from Section 6.
- It does not show that every part of the pattern on Moshrefi's clock is selection.
- We could only run this test cleanly with "within 10 minutes of the final play," not with Moshrefi's exact clock ("within 10 minutes of the market close"). In this period, Kalshi closed markets a median of 12 minutes after the final play in the NBA, 27 in the NHL, 7 in MLB, and about 1 in college. So very few checkpoint observations fall inside Moshrefi's exact window: 4 and 9 (NBA, early and late), 11 and 9 (NHL), 20 and 21 (MLB), 20 and 99 (college). In all professional leagues, none of the observations Moshrefi's window keeps is an eventual winner, which points the same way, but there are too few to measure much. Section 8 looks at Moshrefi's exact window in anotMoshrefi's way.

### 7.6 Data checks for this test

No basketball or hockey play had a missing game clock. (Our code treats a missing clock as unknown instead of as 0:00, so a missing clock could not have put plays in the wrong place.) The random number generator used for the resampling is a standard, seeded one, so the results can be reproduced exactly.

## 8. Inside Moshrefi's exact window

Section 7 could test Moshrefi's exact window only on a handful of observations. This section looks at Moshrefi's window directly, using all the trades in it.

### 8.1 What is in Moshrefi's window

We asked: of the long-shot trading (3 to 20 cents) in the last 10 minutes before the market closed, when in the game did it happen? Almost all of it was live play at the very end of games, not after the game ended:

- NBA: 59% in the last minute of regulation, 33% with 1 to 5 minutes left, 8% in overtime.
- NHL: 93% with 1 to 5 minutes left.
- MLB: 81% in the 9th inning, 15% in extra innings.
- College: 62% in the last minute, 22% with 1 to 5 minutes left, 13% in overtime.

Under 1% came from after the final play. So in practice Moshrefi's window is "the last minutes of the games whose markets happened to close soon after they ended."

### 8.2 Does the closing delay depend on who won?

If Kalshi tended to close markets later when a long shot won, that alone could tilt Moshrefi's window. It does not appear to. For teams that traded at 3 to 20 cents in the final stretch, the median time between the final play and the market close was about the same whether that team went on to win or lose: NBA 8.4 vs 11.0 minutes, NHL 27.3 vs 27.4, MLB 8.3 vs 7.3, college 1.5 vs 1.5. The closing delay adds randomness to which games fall into Moshrefi's window, but not a tilt toward losers.

### 8.3 Which teams does Moshrefi's window keep?

We took every team that traded between 3 and 20 cents during the final stretch. For each, we took its average price during the final stretch (one observation per team, counted equally), whether it won, and whether any of its cheap final-stretch trades fell inside Moshrefi's window.

| | Teams cheap in the final stretch | Of those, eventual winners | Moshrefi's window keeps, of winners | Moshrefi's window keeps, of losers | Gap, all these teams | Gap, only the teams Moshrefi's window keeps | Difference [95% range] |
|---|---|---|---|---|---|---|---|
| NBA | 195 | 19 | 0% | 15% | +0.7 | −9.0 (26 teams, 0 won) | −9.7 [−14.1, −6.0] |
| NHL | 223 | 18 | 0% | 8% | −0.9 | −8.5 (17 teams, 0 won) | −7.6 [−11.8, −4.1] |
| MLB | 362 | 29 | 10% | 59% | −0.1 | −6.6 (200 teams, 3 won) | −6.5 [−9.2, −3.9] |
| College | 785 | 71 | 20% | 49% | 0.0 | −5.6 (364 teams, 14 won) | −5.6 [−7.6, −3.5] |

How to read this: across all teams that were cheap in the final stretch, prices were about right (all gaps within 1 point of zero). Moshrefi's window keeps losers at several times the rate of winners. The teams it keeps show gaps of about −6 to −9 points, the same size as the error on Moshrefi's clock in Section 4. A cheap team that comes back is no longer cheap by the time the game's last minutes arrive, and its comeback makes the game longer, so its cheap moments fall before Moshrefi's window opens.

(A note on college: weighted by contracts traded, as in Section 6, the final-stretch gap is −3.3 points; with one observation per team, as here, it is 0.0. The weighted number is pulled by a few heavily traded games.)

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

**Where it falls short.** The simulated gaps (about −3 to −4) are about half the size of the real ones (about −8), so our simple simulation does not explain the whole real effect. Real games have more ways for comebacks to stretch time than we built in. And in hockey, slow close finishes on their own push the gap the otMoshrefi's way (+4.1), so the direction depends on which feature dominates. The simulation shows the mechanism is real; it does not pin down its exact size.

### 9.2 Fake end times that have nothing to do with who won

**The question.** If the error on Moshrefi's clock comes from the link between "when the game ended" and "who won," then replacing each game's real end with a fake end time that has no link to the result should make the error disappear. If instead late-game prices are simply bad, the error should stay.

**What we did.** For each game, we made a fake end time: the game's actual start time plus the length of a randomly chosen other game from the same league. We then took the 10 minutes before that fake end and computed the long-shot gap. We repeated this 200 times with different random draws.

| League | Gap: 10 min before market close | Gap: 10 min before the real final play | Gap: 10 min before the fake end, middle draw [95% of draws] |
|---|---|---|---|
| NBA | −7.8 | −5.7 | +2.6 [−3.2, +10.8] |
| NHL | −8.9 | −8.6 | 0.0 [−3.9, +8.4] |
| MLB | −8.0 | −7.7 | −1.6 [−5.7, +2.6] |
| College | −6.6 | −6.4 | −4.2 [−6.6, −1.4] |

**What it shows.** In the three professional leagues, the fake-end windows show gaps near zero, and the real-end windows are outside the range of the fake ones. That is what we expect if the real-end error comes from the link to the outcome. College is different: the fake-end window is also negative (about −4), which fits the all-game long-shot bias college markets show (Section 6). In college, the real-end window adds about 2 points on top of that real bias.

**A mistake we fixed.** Our first version of this check did not let a fake end come after the real final play (it was capped there). That cap brings the real end back into the measurement, which defeats the purpose, so we dropped that version. Its results are kept in the saved data file for the record.

### 9.3 Does the error shrink for evenly matched teams?

**The question.** In a two-team game, the favorite's price is roughly 100 cents minus the long shot's price, so checking "are favorites underpriced?" just repeats the long-shot check and adds no new evidence. A better test: if the error comes from losing comebacks, it should be biggest for cheap teams (which need a comeback to win) and close to zero for teams priced near 50 cents (which do not need a comeback; they just need to win a close game).

**What we did.** For each team in Moshrefi's window, we took its average price there, grouped teams by price, and computed the gap in each group. One observation per team, counted equally. The number of teams is in brackets.

| League | 3–10 cents | 10–20 cents | 20–40 cents | 40–60 cents |
|---|---|---|---|---|
| NBA | −5.1 (27) | −13.4 (10) | −5.8 (13) | +0.6 (12) |
| NHL | −6.4 (17) | −12.7 (9) | −30 (1) | −6.1 (21) |
| MLB | −4.6 (188) | −12.1 (99) | −21.6 (61) | −9.0 (23) |
| College | −4.5 (380) | −8.5 (248) | −6.9 (229) | −1.3 (180) |

**What it shows.** The prediction holds for the NBA and college: the 40-to-60-cent group is close to zero. It does not hold for the NHL and MLB, where the 40-to-60-cent teams in Moshrefi's window also won less often than their prices said (−6.1 and −9.0). Those groups are small (21 and 23 teams), so the numbers are noisy, but this check only partly supports our explanation.

### 9.4 Every individual trade instead of one-minute snapshots

**The question.** Our main tables use one-minute snapshots and weight by contracts traded. Moshrefi uses every individual trade and weights each trade equally. Could that difference matter?

**What we did.** We downloaded every individual Kalshi trade in the same 1,461 games, 8.3 million trades in all, from 5 minutes before the final period (MLB: the 7th inning) until the earlier of the market close and 2 minutes after the final play. We then repeated the main comparison, counting each trade once as Moshrefi does.

| | Moshrefi's clock (last 10 min before close): slope | Moshrefi's clock: long-shot gap | Final stretch on the game clock: slope | Final stretch: long-shot gap |
|---|---|---|---|---|
| NBA | 1.72 [1.24, 3.28] | −8.5 [−10.2, −6.8] | 0.87 [0.64, 1.19] | +4.2 [−2.4, +12.4] |
| NHL | 4.33 [2.49, 12.06] | −8.6 [−10.0, −7.2] | 1.13 [0.92, 1.44] | −1.7 [−5.9, +3.3] |
| MLB | 2.12 [1.61, 3.37] | −8.0 [−10.2, −5.0] | 1.01 [0.83, 1.23] | −0.5 [−4.2, +4.2] |
| All three | 1.91 [1.49, 2.92] | −8.3 [−9.7, −6.6] | 0.92 [0.77, 1.18] | +2.3 [−2.8, +6.9] |

**What it shows.** Counting individual trades gives almost the same numbers as the one-minute snapshots, and our slopes on Moshrefi's clock are close to Moshrefi's published ones (1.62, 4.56, 2.05). Weighting each trade by contracts instead of counting each trade once gives the same picture (all three leagues: 1.96 on Moshrefi's clock, 0.90 in the final stretch). Our pre-written failure test was "the pooled final-stretch gap's range lies entirely below −3"; it was not met.

We also repeated Section 8.3 on individual trades. Moshrefi's window kept 9% of eventual winners vs 19% of eventual losers in the NBA (difference −7.6 [−15.0, +0.5], weaker than with snapshots: the range now just includes zero), 0% vs 8% in the NHL (−10.3 [−14.1, −6.7]) and 15% vs 65% in MLB (−7.2 [−9.9, −4.6]).

**A limitation.** We did not download trades made more than 2 minutes after the final play, so Moshrefi's window is slightly cut short in this check. Section 8.1 found that under 1% of the long-shot volume in Moshrefi's window comes after the final play, so this should not matter much.

### 9.5 More games

**The question.** Does the pattern hold outside the March to May 2026 period?

**What we did.** We repeated the main comparison on 3,657 games from other periods: NBA and NHL from October 2025 through February 2026 (932 and 976 games) and MLB from May 16 to September 30, 2026 (1,749 games). This time we only accepted an ESPN match when both teams' abbreviations agreed; 3,682 of 3,716 games matched (the ones that did not were mostly postponed games and doubleheaders).

| | Moshrefi's clock: slope | Moshrefi's clock: long-shot gap | Final stretch: slope | Final stretch: long-shot gap |
|---|---|---|---|---|
| NBA | 1.70 [1.29, 3.00] | −4.3 [−8.4, +3.2] | 1.17 [1.00, 1.39] | −2.7 [−5.0, +1.5] |
| NHL | 5.03 [4.99, 15.16] | −8.8 [−9.1, −5.5] | 0.86 [0.72, 0.96] | +2.6 [−0.2, +7.5] |
| MLB | 1.82 [1.63, 2.13] | −6.8 [−7.9, −5.8] | 0.99 [0.93, 1.16] | +0.6 [−2.3, +2.4] |
| All three | 1.81 [1.71, 2.41] | −6.7 [−8.3, −6.2] | 1.07 [1.01, 1.15] | −1.0 [−2.7, −0.2] |

**What it shows.** The same pattern: steep slopes and gaps of −4 to −9 on Moshrefi's clock, slopes near 1 on the game clock. Our pre-written failure test was "the pooled final-stretch gap's range lies entirely below −2"; it was not met.

**What is new.** With about three times as many games, the pooled final-stretch gap is now measurably below zero: about −1 point, with the NBA the most negative (−2.7). So prices at the end of games, measured on the live clock, are not perfect. They carry a small long-shot bias, similar in size to the bias earlier in games. What does not survive is the large late-game error on Moshrefi's clock.

**Moshrefi's window is thinner in this period.** Kalshi closed markets later after the final play in these months (median 14 minutes in the NBA and 33 in the NHL, versus 12 and 27 in March to May). So Moshrefi's window contains much less live play: only 359 NBA games and 118 NHL games have any trading in it, and the NHL number rests on just 614 one-minute snapshots. For the same reason, the Section 8.3 test tells us little for these two leagues (Moshrefi's window keeps 26 NBA teams and only 1 NHL team). For MLB it repeats: Moshrefi's window keeps 16% of eventual winners vs 71% of eventual losers, and the teams it keeps show a gap 6.6 points [−8.2, −5.1] below all cheap final-stretch teams. Again the closing delay does not depend on who won (median for winners vs losers: NBA 14.2 vs 14.8 minutes, NHL 32.8 vs 33.0, MLB 5.9 vs 6.1).

**The direct test (Section 7) on these games.** This test counts back from the final play, not the market close, so it does not depend on Kalshi's closing delay. It repeats in all three leagues. At the early checkpoint (3:00 left; top of the 9th), cheap teams were about right overall (NBA −0.5, NHL +0.5, MLB +0.2). The "within 10 minutes of the final play" filter kept winners at 19%, 23% and 0% and losers at 48%, 91% and 46%, and moved the gap by −3.9 [−7.8, −0.3], −7.0 [−9.5, −4.6] and −8.8 [−10.8, −6.9]. One exception to "about right at the checkpoint": in the NBA at the late checkpoint (1:00 left), cheap teams were overpriced by 5.4 points (182 games, 8 won), which fits the small negative NBA final-stretch gap above.

### 9.6 What the checks add up to

The checks aimed at the explanation itself all point the same way. A window counted back from the end keeps losers and drops winners, even in a simulated market where every price is fair (9.1). The error goes away in the professional leagues when the end time is replaced with one that has no link to the result (9.2). Counting individual trades reproduces Moshrefi's published numbers on Moshrefi's own sample (9.4). And more games reproduce the pattern (9.5).

The weaker spots:

- The simulation produces only about half the real size.
- The 40-to-60-cent groups in the NHL and MLB do not behave as predicted (small groups).
- On individual trades, the NBA version of the winners-versus-losers test is weaker; its range just includes zero.
- With more games, a small long-shot bias on the live clock is measurable: about 1 point across the three leagues, about 3 in the NBA, and about 3 in college basketball.

So the best statement of the finding is: most of the late-game price error measured by counting back from the market close comes from which trades that window ends up including. What remains when you measure on the live game clock is a small bias toward long shots, similar to the bias seen earlier in games, not a late-game breakdown.

## 10. What this note does and does not cover

- Overtime and extra innings are kept separate from all "final stretch" numbers.
- This note does not test Moshrefi's results on parlays (combined bets on several outcomes), only Moshrefi's late-game calibration result.
- It does not test whether any of these prices could be traded profitably.
- Measuring Kalshi NBA calibration by the game clock is not new on its own: [Angelini and De Angelis (Figure 2)](https://arxiv.org/html/2606.07811v1#S5) already plot it by game-clock minutes remaining. What this note adds is showing that a window counted back from the finish changes the measured calibration of prices that were observed at the same live moment, and why.
- [Page (2012)](https://doi.org/10.1080/00036846.2010.498578) reports that late comebacks are overpriced in betting markets. We have not yet checked which clock that study used.

## Short glossary

- **Contract / price:** pays $1 if the team wins; the price in cents is the market's estimated chance of winning, in percent.
- **Long shot, cheap side:** a team priced 3 to 20 cents.
- **Calibration:** whether things priced at X cents win about X% of the time.
- **Long-shot gap:** for 3-to-20-cent trades, the average of (won minus price), in percentage points. Negative means long shots won less often than their price said.
- **Slope (Platt slope):** a one-number summary of calibration across all prices. 1 means correctly priced on average; above 1 means cheap teams are overpriced and expensive teams underpriced.
- **Market close:** when Kalshi stopped trading a game's market, usually some minutes after the game ended.
- **Final play:** the last play of the game in ESPN's records, with its real-world time.
- **Game clock:** the time on the scoreboard, or the inning.
- **Final stretch:** the last 5 minutes of regulation on the game clock, or the 9th inning.
- **One-minute price snapshot ("candle"):** Kalshi's per-minute record of the last trade price and the number of contracts traded in that minute.
- **95% range:** how much a number could move by chance, from resampling games.
- **Selection:** when the way a sample is chosen depends on the outcome, which makes the sample misleading.

[Analysis code](../browser/late_game_timing_artifact.js) · [Simulation code](../sim/timing_selection_sim.py) · [Saved results](../data/late_game_timing_artifact.json) · [Pre-written robustness plan](timing-robustness-plan.md)
