# Time-to-Expiry in Prediction Market Calibration: ex ante vs. ex post

Benjamin Thompson, Independent Researcher

## Introduction

Moshrefi (2026) argues that time-to-expiry (TTE) should be taken into account when determining how far off prediction markets can be from true probabilities of events (i.e. are “calibrated”). The study examines trades from Kalshi across several sports markets, finding that as TTE falls, calibration deteriorates at predictable rates: lower priced contracts win less often than their prices entail. This paper argues this relationship needs an additional qualification: *ex-ante* time-to-expiry (or eaTTE), which we proxy by the game clock at the time the trade was made. Trades are made on information available at the time, which may not include the knowledge that a team that was losing may come back and time-to-expiry might be extended. Looking backward in real time from the end of a game with a hard cutoff (say, 5 or 10 minutes) does not take into account that at the time these trades were made, they may have been fairly-priced.

An example may help illustrate the point. Suppose 100 well-calibrated trades in a contract on Team A vs. Team B are made on Team A at \$0.05, with 30 seconds left on the game clock; suppose also that in 5 of them, Team A will win. Now, in 2 of the winning cases, the losing team comes back and forces the opposing team to call a time out, meaning that another 30 seconds elapses outside of the game clock (so time-to-expiry is extended by 30 seconds). In every other case, no team calls a timeout, and the time elapsed on the clock reflects actual time-to-expiry. If we look backward from the end of the game, then we will consider only 98 cases, of which 3 win, all priced at \$0.05 with a “real” probability of 3.1%. The contracts then look mis calibrated, even though there was no miscalibration at the time they were placed. The difference between game clock and actual time-elapsed can therefore matter quite a lot in determining calibration, *specifically when games are extended because of longshots coming back to win.*

Empirically, we find that this does matter: in other words, much of the miscalibration seems to disappear when we swap TTE (or, in reality, *ex post* TTE, or epTTE for short) for eaTTE. The rest of the paper proceeds as follows: Section 2 provides some background on prediction markets and Moshrefi (2026), Section 3 provides an overview of the data and estimation strategy, Section 4 provides the main results, including a direct comparison of epTTE and eaTTE as conditioning variables in calibration exercises. Section 5 concludes.

## Background

Prediction markets are markets in which contracts that pay off \$1 if a specified event occurs and \$0 if the event does not occur. The market price, can, under some conditions, reflect the probability that the event occurs ([Wolfers, J., and E. Zitzewitz. 2006](https://www.nber.org/system/files/working_papers/w12200/w12200.pdf)). Interest and activity in prediction markets has grown considerably over the last few years as firms such as Kalshi and Polymarket have started to allow widespread trading of these contracts in the United States; recent evidence points to trading in prediction markets displacing other forms of investment ([Baker et al, 2026](https://www.nber.org/system/files/working_papers/w35520/w35520.pdf)).

The extent to which implied prices reflect true probabilities has drawn increasing interest as platforms add more features to markets, such as stacked combination trades and “cashout” opportunities that automatically sell once the price reaches a certain level. [Moshrefi (2026)](https://arxiv.org/abs/2607.14430) explores an interesting dimension of prediction markets based on sporting events, specifically how the time-to-expiry affects whether a market price reflects a ‘correct’ probability. In-game trades can be made closer and closer to the event resolution (i.e. the end of the game), and the study finds that trades made closer to the end do not reflect probabilities as well as those made with more time left, consistent with previous findings on favorite-longshot bias.

Moshrefi (2026) measures time-to-expiry as the difference between when the trade was made and when the event resolved. This choice of time-to-expiry can systematically remove trades for contracts that eventually resolved in such a way that the time-to-expiry was extended as the cheaper contract looked increasingly profitable. To put things more simply, this backward-looking choice of time-to-expiry, which we call *ex post* TTE, or epTTE, can remove from consideration winning longshot trades that were priced fairly at the time they were placed. As explanations for bias largely rest on behavior factors, trades arguably grouped according to an *ex ante* measure of time-to-expiry, such as how much time was left on the game clock. For brevity we refer to *ex post* TTE as epTTE and *ex ante* TTE as eaTTE. We can now turn to how the data and how we test the idea that conditioning on eaTTE can remove an apparent favorite-longshot bias induced by conditioning on epTTE.

## Data and Methodology

### Data Sources and Samples

Our data come from two main sources:

1.  Kalshi

Kalshi publishes a record of every individual trade in every market, including the exact time (in seconds), the price, and the number of contracts. These prices are publicly available via Kalshi’s [Market Data API](https://docs.kalshi.com/getting_started/quick_start_market_data).

2.  ESPN

Kalshi does not contain data on what was happening *in-game* for each game, so we get these details from ESPN for each game-market. The most important data here is the game clock. The time of the final play and the score is also used in robustness checks described later in the study. These game data are matched to Kalshi trade data using team abbreviations, league name, and scheduled start time.

Our main sample includes NBA, NHL, and MLB game-winner markets that closed between March 1 and May 15, 2026 (for ease of comparison with results in Moshrefi (2026). This includes 1,482 games available on Kalshi and matched to ESPN. This sample includes 406 NBA, 431 NHL, and 645 MLB games.

As an addendum to our main sample, we also include 1676 men’s college basketball games from Nov 3 through Dec 10, 2026 (which includes 9.6 million trades), in addition to 3,684 more games from the NBA and NHL from October 2025 through February 2026, and 1766 MLB games from May 16 through September 30, 2026. For all of these, we downloaded trades from 5 minutes before the final period (for MLB terms, this was the 7<sup>th</sup> inning) until the market closed.

We compare several game periods throughout this analysis, including (1) Regulation, which is the normal length of a game, (2) the “final stretch” which is the last 5 minutes of a game clock in regulation or the 9<sup>th</sup> inning in baseball, and (3) the rest of the final period, which is the earlier part of the final quarter (i.e. the first 10 minutes of the 4<sup>th</sup> quarter of an NBA game). (4) “Earlier” means everything before that, including pre-game trading. Note that the “final stretch” doesn’t include overtime and extra-innings.

### Methodology

We measure calibration in two ways. The first is the long-shot gap: for contracts priced between 3 and 20 cents, the average difference between whether the contract won (1 or 0) and its price, in percentage points. A negative gap means cheap contracts win less often than their prices imply. The second, following Moshrefi (2026), summarizes calibration across all prices: we regress whether a contract won on the log-odds of its price (a logistic regression), and report the slope. If prices are well calibrated, plotting win rates against prices traces the 45-degree line, and the slope is 1 (with an intercept of 0). A slope above 1 means win rates rise faster than prices: cheap contracts win less often than their prices imply and expensive contracts win more often, the pattern known as the “favorite–long-shot bias.”

## Results

### Main Results

**Table 1.** Computed Slopes compared to Moshrefi (2026)

| **League** | **Computed Slope under epTTE (95% C.I.)** | **Moshrefi (2026)** |
|------------|-------------------------------------------|---------------------|
| NBA        | 1.61 (1.21, 2.78)                         | 1.62                |
| NHL        | 5.33 (2.80, 11.01)                        | 4.56                |
| MLB        | 1.97 (1.48, 2.98)                         | 2.05                |

We start by calculating the slopes found in Moshrefi (2026) based on our data. We call this epTTE as TTE is calculated backward from when the game was known to end; this is to be contrasted with results under eaTTE, calculated in the next section. 95% confidence intervals are computed by bootstrapping across games in each league. We find that Moshrefi’s estimates fall within our confidence intervals and are reasonably close to our medians. Furthermore, Moshrefi’s trade totals are 13.0 million for the NBA, 7.1 million for the MLB, and 2.8 million for the NHL, and ours are 13.0M, 7.5M, and 3.5M respectively.

Again, to be clear about what these slopes mean: these slopes essentially summarize the difference between contract prices and real win rates. Under a slope of 1, an event priced at \$0.10 should win around 10% of the time. However, if a team only wins around 3% of the time instead, we say the contract is *overpriced*. Over many contracts with multiple price levels, we can calculate this imbalance and a new slope. A \$0.10 contract that wins only 3% of the time is consistent with a slope of 1.6; the greater the slope, the less the prices reflect the actual real probability of the event.

**Table 2.** Computed Slopes under eaTTE and epTTE

| **League**      | **Computed Slope under epTTE (95% C.I.)** | **Computed Slope under eaTTE (95% C.I.) – last 5 minutes/9<sup>th</sup> inning** | **Computed Slope under eaTTE (95% C.I.) – last 1 minutes/bottom of 9<sup>th</sup> inning** |
|-----------------|-------------------------------------------|----------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------|
| NBA             | 1.61 (1.22, 3.03)                         | 0.88 (0.65, 1.19)                                                                | 0.75 (0.48, 1.27)                                                                          |
| NHL             | 5.33 (2.58, 12.79)                        | 1.15 (0.96, 1.53)                                                                | 1.53 (1.03, 3.88)                                                                          |
| MLB             | 2.00 (1.55, 3.15)                         | 0.99 (0.80, 1.17)                                                                | 0.85 (0.65, 1.12)                                                                          |
| NCAA Basketball | 1.64 (1.41, 1.95)                         | 1.15 (0.99, 1.34)                                                                | 1.13 (0.98, 1.33)                                                                          |

Table 2 recalculates the slope using a different measure of TTE: *ex ante* time-to-expiry, or eaTTE. As aforementioned, this measure of TTE reflects the game clock, or, in leagues without a game clock, where the game was on the scoreboard when the event happened. The computed slopes under epTTE uses trades made in the last 10 minutes of the Kalshi market being open. The eaTTE column uses a different time: specifically, it uses trades in the last 5 minutes of regulation on the game clock (in the NBA 4<sup>th</sup> quarter or the NHL 3<sup>rd</sup> period), or in the case of MLB, in the 9<sup>th</sup> inning. Here, overtime and extra inning situations are excluded. 95% confidence intervals are computed via bootstrapping across games. We also compute the results using an even tighter interval for eaTTE (1 minute, or the bottom of the 9<sup>th</sup> inning in the MLB).

Note that these two clocks are not directly comparable by virtue of how they’re designed, and in fact, the difference between them is part of the “selection” issue with the data that this paper is pointing out. As a result, these two columns don’t contain the same trades or even the same games.

### Discussion

When slopes are calculated in this way under eaTTE, they are, in every case, much smaller in magnitude and are much closer to 1. With little time left on the clock *at the time the trade was placed*, we can see that these slopes are all consistent with 1, implying that the documented favorite-longshot bias could be an artifact of how TTE is calculated. Moshrefi (2026) does not look at college basketball, but we include this market for (1) completeness, since the data is available, and (2) to highlight that there *may* still be favorite-longshot bias observed even under eaTTE. Our results are consistent with a slope slightly higher than 1. However, as with the results from other leagues, the computed bias is not nearly as high.

To be clear, we do not mean to imply in these results that no favorite-longshot bias exists. We simply call attention to the fact that when examining calibration through the lens of time to expiry, only the information available at the time the trade was placed should be used. Calculated potential biases can be much smaller under these constraints, and in most cases are consistent with market prices calibrated to prediction probabilities.

## Conclusion

To summarize our findings, we firstly point out that up to this point, work on prediction-market calibration that conditions on time-to-expiry (TTE) largely relies on a backward-looking metric that can systematically remove trades from consideration that were properly calibrated at the time they were placed. We then test this hypothesis using a new definition of time-to-expiry that we call *ex ante* TTE (eaTTE), and find that the heavy longshot-favorite bias toward the end of matches is substantially “reduced” when using only forward-looking information. This main result holds in every market and under multiple eaTTE windows. It’s important to note that we don’t show that there is *no* favorite-longshot bias; just that it’s substantially different and lower from previously documented biases. In many cases, the results are consistent with correctly calibrated market prices.
