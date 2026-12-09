# The Market Failure of Prediction Markets
### Speculative Demand, Information Production, and Endogenous Market Formation

**Preliminary working paper**

## Abstract

Prediction markets are frequently justified on the grounds that they aggregate dispersed information and produce accurate forecasts of uncertain events. However, the commercial incentives governing these markets need not align with the social objective of information production. This paper develops a conceptual framework in which speculative demand influences prediction markets along three margins: the selection of events for which markets are created, the allocation of resources toward different forms of information acquisition, and the determination of equilibrium prices.

First, commercial prediction markets may disproportionately emerge around events that generate speculative interest rather than those for which accurate forecasts have the greatest social value. Because a dollar of demand for cheap, low-probability contracts generates more fee revenue than a dollar of demand for expensive ones, operators may also have an incentive to design contract menus (multi-leg combinations, wide strike ladders, low minimum prices) that expand trading at extreme prices, where calibration is weakest. Second, participants may rationally devote resources to predicting the behavior of other traders rather than the outcomes of underlying events. Third, speculative resale opportunities and nonpecuniary benefits from participation may cause equilibrium prices to diverge from fundamental probabilities.

Algorithmic trading may amplify these mechanisms by reducing the cost of acquiring and exploiting information about market participants. Together, these mechanisms suggest that improvements in the commercial viability and financial sophistication of prediction markets need not translate into improvements in their informational value. We review recent transaction-level evidence from Kalshi, present preliminary evidence that late-game NBA underdog contracts are overpriced, and propose tests of the market-design incentive using public exchange filings and trade data. The framework motivates an examination of alternative market designs that better align private trading incentives with the social returns to forecasting.

## 1. Introduction

The central economic justification for prediction markets is their capacity to aggregate information. By allowing individuals with heterogeneous beliefs and privately held information to trade securities whose payoffs depend on future events, prediction markets create financial incentives for participants to reveal information through their trading decisions. Under appropriate conditions, the resulting prices provide useful estimates of the probabilities of future events.

Implicit in much of the public discussion surrounding prediction markets is the assumption that their expansion as commercial institutions will also expand their usefulness as forecasting institutions. Greater participation, deeper liquidity, and more sophisticated trading technology are generally understood to improve the quality of the information embedded in market prices.

This paper questions whether these objectives are necessarily aligned.

A commercial prediction market serves at least two functions. It provides a mechanism through which information about uncertain events can be aggregated, and it provides a venue through which individuals can speculate on changes in the prices of financial contracts. Although these functions may complement one another, they are economically distinct.

An individual purchasing a prediction market contract need not believe that its price understates the probability of the underlying event. The individual may instead believe that the contract can subsequently be sold at a higher price. Similarly, an individual may purchase a contract because holding it provides entertainment or increases the utility derived from observing the underlying event.

The financial incentives facing market participants therefore need not exclusively reward the acquisition of information about future events. They may also reward the acquisition of information about the preferences, biases, and anticipated behavior of other participants.

Moreover, the commercial incentives facing market operators need not reward the creation of socially valuable forecasts. To the extent that operators derive revenue from trading activity, they have incentives to create and promote markets that generate transaction volume, regardless of the incremental informational value those markets provide.

These observations motivate three related questions:

1. Which uncertain events receive prediction markets, and how does this selection relate to the social value of forecasting those events?
2. How do market participants allocate resources between acquiring information about underlying events and acquiring information about other participants?
3. Under what conditions do equilibrium prices reflect speculative demand rather than fundamental probabilities?

The distinction between these three margins is important. A prediction market industry could produce perfectly calibrated forecasts conditional on market existence while systematically failing to produce forecasts for events of substantial social importance. Alternatively, an industry could offer markets covering a wide range of events while generating prices that convey relatively little fundamental information.

The informational performance of prediction markets must therefore be evaluated not only in terms of the accuracy of observed prices, but also in terms of the selection of events being forecast and the incentives governing the production of information.

## 2. Relationship to the Existing Literature

This paper draws on several established strands of economic research.

The first concerns the interpretation of prediction market prices. Manski (2006) shows that when traders are risk-neutral and have equal budgets, the equilibrium price is a quantile of the distribution of traders' beliefs rather than its mean, so the price can lie far from the average belief. Wolfers and Zitzewitz (2006) show that under other assumptions, notably log utility, the price does equal the mean belief, and that in practice the gap is usually small except near the extremes of the price range. Page and Clemen (2013) find that Intrade prices were reasonably calibrated for near-term events but showed a favorite-longshot pattern for events far in the future.

The second concerns speculative asset pricing. Harrison and Kreps (1978) and Scheinkman and Xiong (2003) demonstrate how heterogeneous expectations and opportunities for resale can generate asset prices that exceed fundamental valuations. De Long et al. (1990) further demonstrate that rational speculators may amplify the behavior of noise traders rather than correct the distortions they introduce.

The third concerns the favorite-longshot bias. A substantial literature, beginning with racetrack betting, documents the systematic overpricing of securities associated with low-probability outcomes. Explanations include heterogeneous beliefs (Gandhi and Serrano-Padial, 2015), probability misperception or weighting (Snowberg and Wolfers, 2010), preferences for positively skewed payoffs, and institutional constraints; Ottaviani and Sørensen (2008) survey the main explanations. Recent transaction-level studies confirm the pattern on Kalshi (Bürgi, Deng and Whelan, 2026; Becker, 2026) and are reviewed in Section 2.1.

The fourth concerns the economics of information production. Arrow (1962) establishes that the private returns to information production need not coincide with its social returns. Grossman and Stiglitz (1980) demonstrate that informational efficiency must be understood in conjunction with the incentives facing individuals who incur costs to acquire information.

A fifth, closely related strand concerns how gambling operators design products around bettors' biases. Levitt (2004) shows that sportsbooks do not simply balance their books but set prices to exploit predictable bettor preferences. Parlays, which compound several bets into one low-probability, high-payout ticket, are the clearest example of a product whose appeal rests on the overweighting of small probabilities. To our knowledge this supply-side perspective has not been applied to the menu of contracts listed by prediction market exchanges, which is the focus of Section 3.4.

### 2.1 Recent evidence from commercial prediction markets

Several recent studies document where commercial prediction market prices depart from realized frequencies.

- Bürgi, Deng and Whelan (2026) study 46,282 Kalshi contracts from 2021 to April 2025. Contracts costing 10 cents or less lose over 60% of the money invested, while contracts priced above roughly 70 cents earn small positive returns. Traders who take liquidity lose 31.5% on average, compared with 9.6% for those who provide it.
- Becker (2026) studies 72.1 million Kalshi trades through November 2025. Contracts priced at 5 cents win 4.18% of the time, all price levels below 20 cents underperform, and the gap between liquidity takers and providers is smallest in finance markets and largest in entertainment, media, and world events.
- Moshrefi (2026) studies roughly 23 million Kalshi NBA, MLB, and NHL moneyline trades from March to May 2026. Prices are close to calibrated from roughly 30 minutes to four hours before a market closes but break down in the final ten minutes. Cross-game parlays are overpriced relative to the product of their leg prices, with the markup rising by about 3% per additional leg.
- An analysis of Kalshi fills published by DefiLlama (2026) finds that the share of trades at prices below 10 cents doubled from 9.2% in October 2025 to 18.6% in September 2026, a period in which Kalshi introduced multi-leg combination contracts, 15-minute cryptocurrency contracts, finer price increments, and a lower minimum price. About 55% of combination-contract trades occur below 10 cents.
- Our own preliminary analysis of 404 Kalshi NBA game markets settled between October 4 and December 7, 2026 (Section 8.4) finds that minute-by-minute prices are close to calibrated in the first 70 minutes after tip-off, while in the final stretch of games underdog contracts priced near 7 cents win only 3.2% of the time.

Together these results suggest that commercial prediction market prices are informative in the middle of the price range but distorted at the extremes and near expiry, and that the share of trading occurring at the extremes has grown. of this paper is to integrate these mechanisms into a framework in which both the existence of prediction markets and the nature of information acquired by participants are endogenous.

Rather than treating prediction markets as exogenously provided institutions whose performance can be evaluated through observed price calibration, the paper examines the incentives governing the production of forecasts themselves.

## 3. Endogenous Prediction Market Formation

### 3.1 Commercial incentives

Consider a set of potentially forecastable events, indexed by j. A commercial prediction market operator chooses which events to list and how much attention and liquidity support to allocate to each market.

Let expected profits from operating market j be given by:

πⱼ = τⱼ E[Vⱼ] − Cⱼ

where τⱼ represents the effective revenue generated per unit of trading activity, Vⱼ represents trading volume, and Cⱼ represents the cost of creating and maintaining the market.

In the absence of cross-market complementarities or other strategic considerations, the operator creates the market when expected profits are positive.

Trading volume may depend on several characteristics of the underlying event, including:

- Public interest in the outcome.
- The entertainment value of participation.
- Expected price volatility.
- The frequency with which new information arrives.
- Opportunities for speculative resale.
- The availability of privately held information.
- The cost of participating in the market.

Only some of these characteristics are directly related to the production of socially valuable information.

An event may generate substantial trading activity precisely because its outcome is emotionally salient, because participants derive entertainment from holding positions, or because its associated contracts exhibit frequent price fluctuations.

Conversely, an event may have substantial implications for economic or public policy decisions while attracting little speculative interest.

### 3.2 Social returns to market formation

A social planner interested in information production would evaluate markets according to a different objective.

Let the net social value of establishing market j be:

Wⱼ = Bⱼ(ΔIⱼ) − Kⱼ

where ΔIⱼ represents the incremental information produced by the market relative to available forecasting alternatives, Bⱼ represents the social benefits of that information, and Kⱼ represents the social costs of producing it.

The value of information depends not merely on whether uncertainty is reduced, but on whether that reduction improves consequential decisions.

For example, a more accurate forecast of a regional water shortage may facilitate infrastructure investment, resource allocation, and public policy responses. A similarly accurate forecast of the outcome of a sporting event may have considerably smaller benefits outside the market itself.

The commercial profitability of a prediction market and the social value of its forecasts need not be positively correlated.

Consequently, a commercially provided system of prediction markets may underprovide forecasts for events with high social informational value but limited speculative appeal.

This inefficiency can persist even when all existing prediction markets are perfectly calibrated.

### 3.3 The endogenous allocation of liquidity

Market creation is only one component of the selection problem.

Even when the marginal cost of creating a prediction market is negligible, meaningful forecasting may require sufficient participation, liquidity, and attention from informed traders.

The existence of a listed contract does not imply the existence of an informative market.

Commercial prediction markets may therefore exhibit endogenous selection along both an extensive margin, determining which markets exist, and an intensive margin, determining which markets receive sufficient resources to produce informative prices.

### 3.4 Volume incentives and the menu of contracts

The selection problem has a sharper form when the demand that generates volume is itself a source of mispricing.

An exchange-style operator does not take the other side of trades, so it does not profit directly from mispricing. It profits from activity. Kalshi's general trading fee, for example, is 0.07 × C × P × (1 − P), rounded up to the next cent, where C is the number of contracts and P is the price in dollars. Measured per contract, this fee is largest at 50 cents. Measured per dollar a buyer spends, it equals 0.07 × (1 − P), so it is about 6.7% of the stake for a 5-cent contract and about 2.1% for a 70-cent contract. A dollar of demand for cheap contracts therefore generates more fee revenue than a dollar of demand for expensive ones.

The comparison depends on whose capital is scarce. The counterparty to a 5-cent purchase commits 95 cents and pays the same small per-contract fee, so per dollar of capital committed by both sides combined, fee revenue is highest at 50 cents, not at the extremes. Cheap contracts are more profitable for the operator only if the budgets of recreational buyers are the binding constraint while liquidity providers' capital is comparatively cheap. A second channel works through reported volume: if volume is counted in contracts at their $1 face value, a dollar spent at 5 cents adds twenty times as much reported volume as a dollar spent near $1.

If demand for low-probability, high-payout contracts is a large and growing source of volume, an operator choosing which events to list, how many strike levels to offer, whether to allow multi-leg combinations, and how low the minimum tick should be has an incentive to choose a menu that caters to that demand. Each of these choices mechanically increases the number of contracts trading at extreme prices. A combination contract with several legs is priced near zero by construction; a ladder of strike levels extending far from the current value of an index creates many contracts priced at one or two cents. The same applies to sports derivatives. A single game can support a moneyline, ladders of point-spread and total-points lines, and over/under lines on individual players' statistics. All of these settle on the same underlying event, so the operator's choice of how many lines to list, and how far from the expected outcome to place them, determines how much of the game's trading occurs at extreme prices. Because these contracts share one underlying event, differences in calibration among them reflect contract design rather than differences in available information, which makes them a useful setting for testing the hypothesis.

The hypothesis has two versions, which have different welfare implications and can be distinguished empirically:

1. **Catering.** The operator adds longshot-heavy products, which attract new volume at extreme prices, but calibration within pre-existing markets is unchanged.
2. **Spillover.** The new products change who participates on the platform, so that calibration in pre-existing markets also deteriorates.

Under either version, studies that pool all listed contracts will find that the average calibration of the platform worsens over time as its product mix shifts, even if no individual market becomes less efficient. Operators also face countervailing incentives, including the value of being cited as an accurate forecaster and regulatory scrutiny of products that resemble gambling, so the net effect is an empirical question. Section 8.1 proposes tests.

### 3.5 Implications for empirical evaluations

The endogenous selection of prediction markets complicates empirical evaluations of their forecasting performance.

Researchers typically evaluate calibration or forecast loss using events for which market prices are observable. Such evaluations characterize the performance of prediction markets conditional on their existence and, frequently, conditional on sufficient trading activity.

However, if speculative appeal influences both market formation and forecast accuracy, the observed sample of prediction markets is selected on a determinant of forecasting performance.

The direction of this selection effect is theoretically ambiguous. Speculative demand may introduce price distortions, but it may also provide liquidity and financial incentives for informed participation.

Accordingly, the forecasting performance of commercially successful prediction markets cannot necessarily be generalized to the broader universe of potentially forecastable events.

## 4. Endogenous Information Acquisition

### 4.1 Fundamental and strategic information

Participants in prediction markets can acquire at least two distinct forms of economically valuable information.

Fundamental information concerns the probability of the underlying event.

Strategic information concerns the anticipated trading behavior of other market participants.

A participant with superior fundamental information may profit by purchasing contracts whose prices understate their expected settlement values.

A participant with superior strategic information may profit by anticipating changes in demand and reselling contracts before settlement.

Both activities can generate private financial returns. However, their contributions to the production of socially valuable forecasts may differ.

### 4.2 Allocation of research resources

Suppose participants face a resource constraint governing their acquisition of information.

Let e_F denote resources devoted to fundamental information acquisition and e_S denote resources devoted to strategic information acquisition.

Participants choose these allocations to maximize expected trading profits net of information acquisition costs.

The relative returns to the two activities depend on market characteristics, including liquidity, settlement horizons, participant composition, transaction costs, and the availability of resale opportunities.

When anticipated changes in market demand generate sufficiently attractive trading opportunities, participants may rationally substitute away from fundamental information acquisition.

This substitution need not reflect irrationality or incorrect beliefs about the underlying event. It follows from the private incentives governing the allocation of scarce research resources.

The resulting equilibrium may exhibit a divergence between the sophistication of market participants and the quality of the information produced by the market.

## 5. Speculative Demand and Price Formation

Consider a binary prediction market contract that pays one dollar if an event occurs and zero otherwise.

A risk-neutral participant who intends to hold the contract until settlement values it according to the participant's subjective probability of the event occurring.

When resale is possible, however, the participant's valuation may also depend on the expected distribution of future market prices.

A participant may therefore purchase a contract at a price exceeding their own estimate of its fundamental value if they anticipate an opportunity to resell it profitably.

In addition, participants may derive nonpecuniary utility from holding particular contracts. This utility may arise from entertainment, emotional attachment to an outcome, or preferences for positively skewed payoffs.

These mechanisms imply that equilibrium demand for prediction market contracts need not be determined exclusively by beliefs about underlying events.

Importantly, the presence of such demand does not establish that equilibrium prices must be distorted. Informed traders may absorb speculative demand and correct mispricing.

Whether distortions persist depends on the costs and risks of taking opposing positions, collateral requirements, liquidity, and the incentives to acquire fundamental information.

Collateral is especially important at the extremes. A trader who believes a 5-cent contract is worth only 3 cents corrects the price by buying the opposite side at 95 cents, committing 95 cents of capital to earn an expected 2 cents. The capital required to correct a given mispricing rises sharply as prices approach zero or one, which is one reason distortions concentrate there.

## 6. Algorithmic Trading and Information Production

The introduction of algorithmic trading changes the costs of acquiring and acting upon both fundamental and strategic information.

Algorithms can improve forecasting by processing information about underlying events more rapidly and accurately than human participants. They can also improve liquidity and reduce transaction costs.

However, algorithms can be designed to predict order flow, identify behavioral regularities, and anticipate the trading decisions of other algorithms without directly estimating the probability of the underlying event.

If technological improvements disproportionately reduce the cost of acquiring strategic information, they may increase its relative profitability.

For example, an algorithm that detects a predictable surge of recreational demand for underdog contracts late in sporting events could buy those contracts shortly before the surge and resell them into it. Such a strategy profits from forecasting order flow and adds to the overpricing while it lasts. By contrast, an algorithm that simply sells overpriced longshot contracts and holds to settlement profits by pushing prices toward realized frequencies. The two strategies can look similar in aggregate data, which is why distinguishing them requires account-level holding periods (Section 8.2).

The possibility of such strategies suggests that improvements in trading technology need not monotonically improve informational efficiency.

A central hypothesis of this paper is that algorithmic trading may, under certain conditions, crowd out fundamental information acquisition while increasing overall trading activity and market sophistication.

This hypothesis requires both theoretical characterization and empirical validation.

## 7. Market Design and Welfare

The preceding framework suggests that the informational performance of prediction markets depends on institutional design along multiple dimensions.

Potential interventions include:

- Subsidizing markets with high social informational value but limited commercial appeal.
- Altering resale opportunities or trading frequency.
- Reducing collateral constraints that prevent informed traders from correcting mispricing, for example through portfolio margining or interest paid on posted collateral.
- Publishing a recalibrated probability alongside the traded price, using the platform's own history of prices and outcomes (in the spirit of Snowberg and Wolfers, 2010), and reporting the best bid and ask rather than the last trade.
- Rewarding forecasting accuracy independently of trading profitability.
- Separating forecasting mechanisms from speculative trading mechanisms.

These interventions involve trade-offs.

Restrictions on resale may reduce speculative demand but also discourage liquidity provision and inhibit the incorporation of new information. Subsidies may encourage the production of socially valuable forecasts but also attract participants whose primary objective is capturing the subsidy.

The appropriate objective is therefore not necessarily the elimination of speculation. Rather, it is the design of institutions that harness the beneficial effects of speculative participation while limiting its potential to distort information production.

## 8. Proposed Empirical Strategy

The empirical analysis would proceed along three dimensions.

### 8.1 Market selection

Construct a universe of potentially forecastable events independently of existing commercial prediction markets.

Examine whether market formation, liquidity, and trading volume are associated with measures of speculative appeal after accounting for forecastability, resolution costs, public relevance, and the availability of information.

The volume-incentive hypothesis of Section 3.4 can be tested with public data. Kalshi, as a CFTC-registered exchange, self-certifies each new contract type with the CFTC, and these filings are public and dated. Combined with Kalshi's public market and trade data, they allow three tests.

1. **Product-launch event study.** Date each product change that expands the menu of extreme-price contracts, such as the introduction of combination contracts, new short-horizon contract series, finer price increments, and reductions in the minimum price. For each change, compare the weeks before and after in (a) the share of volume at prices below 10 cents, (b) the calibration gap at those prices, and (c) estimated fee revenue per dollar traded. Categories and contract series not affected by the change serve as a comparison group.
2. **Catering versus spillover.** Restrict attention to contract series that existed before a given launch and test whether their calibration changes afterward. Unchanged calibration with new volume elsewhere supports catering; deteriorating calibration in pre-existing series supports spillover.
3. **Strike-ladder design.** For recurring contracts with a ladder of strike levels, such as index, cryptocurrency, and weather contracts, measure over time how far the listed strikes extend from the prevailing value, and the share of strikes whose opening price is below 5 cents. Test whether ladders widen beyond what is needed to cover plausible outcomes, and whether the widest strikes show the largest calibration gaps and fee revenue per dollar.
4. **Lines within the same game.** For sports, collect every listed line on each game (spread, total, and player statistic lines) with its opening price. Compare calibration across lines within a game, which holds the underlying event fixed, and track the share of lines opening below 15 cents over time. A related test needs no outcomes: a ladder of point-spread lines implies a distribution of the final margin, so far lines priced above what the central lines imply indicate overpriced tails.
5. **Menu adjustment.** Reconstruct the weekly menu of prop types and players from settled markets, and test whether a prop's continuation or expansion is predicted by its volume at prices below 10 cents after controlling for its total volume. Kalshi's addition of NBA player props in November 2025 provides a launch date for the event study in test 1, with NHL game markets as a comparison group.

### 8.2 Information acquisition and trading behavior

Use transaction-level data to distinguish trading strategies associated with forecasting settlement outcomes from strategies associated with forecasting subsequent price movements.

Investigate whether algorithmic participants disproportionately specialize in either activity and whether their participation is associated with changes in market calibration.

Observational estimates would need to address endogenous entry, market selection, and the difficulty of inferring trader objectives from transactions alone.

### 8.3 Experimental market design

Construct experimental prediction markets in which the underlying information environment is held constant while market characteristics are varied.

Potential treatments include resale restrictions, differences in collateral requirements, the introduction of algorithmic participants, and variation in the costs of acquiring fundamental and strategic information.

Such experiments could help identify the causal effects of market design on information acquisition, trading activity, and forecast accuracy.

### 8.4 Preliminary evidence: Kalshi NBA game markets

As a first look at in-game pricing, we collected minute-by-minute best bid and ask prices from Kalshi's public API for 404 NBA game markets settled between October 4 and December 7, 2026, one contract per game, and compared each minute's bid-ask midpoint with the game's outcome. Tip-off was estimated as the first minute the price moved 4 cents from its pregame level. Minutes with a bid-ask spread above 10 cents and prices at 1 or 99 cents were excluded.

In the first 70 minutes after tip-off, prices were close to realized win rates: contracts priced around 15 cents won 14.9% of the time and contracts around 25 cents won 25.7%. From 105 minutes after tip-off onward, underdog contracts were overpriced: contracts around 7 cents won 3.2% of the time, around 15 cents 10.8%, and around 25 cents 20.2%. These results are preliminary. The sample is one partial season, confidence intervals for the cheapest contracts are wide, midpoints rather than transaction prices are used, and fees are ignored. The script and chart are in this repository (`kalshi_nba_calibration.py`, `nba_longshot_calibration.png`).

A natural extension compares pregame closing prices with in-game prices for the same games, and pregame calibration across periods in which the set of available products differed. Kalshi has offered in-game trading on sports since it introduced sports contracts in January 2025, so the introduction of in-game trading itself falls outside the period of most available data; later product changes listed in Section 8.1 provide more usable variation.

## 9. Conclusion

Prediction markets are often presented as institutions capable of transforming private financial incentives into publicly valuable information.

However, this transformation is neither automatic nor necessarily complete.

The commercial provision of prediction markets introduces incentives governing which events are forecast, which forms of information participants acquire, and how that information is reflected in equilibrium prices.

These incentives may produce a system that is highly effective at facilitating speculation without being equally effective at producing socially valuable knowledge.

The central question is therefore not simply whether prediction markets work, but whether the markets that emerge through commercial incentives are the markets that society would choose if its primary objective were the production of information.

## Preliminary References

Arrow, K. J. (1962). Economic Welfare and the Allocation of Resources for Invention. In R. R. Nelson (Ed.), *The Rate and Direction of Inventive Activity* (pp. 609–626). Princeton University Press.

Becker, J. (2026). The Microstructure of Wealth Transfer in Prediction Markets. Working paper. https://www.jbecker.dev/research/prediction-market-microstructure

Bürgi, C., Deng, W., & Whelan, K. (2026). Makers and Takers: The Economics of the Kalshi Prediction Market. CEPR Discussion Paper 20631. https://www2.gwu.edu/~forcpgm/2026-001.pdf

De Long, J. B., Shleifer, A., Summers, L. H., & Waldmann, R. J. (1990). Positive Feedback Investment Strategies and Destabilizing Rational Speculation. *Journal of Finance*, 45(2), 379–395.

DefiLlama Research (2026). Prediction or Roulette? Kalshi's Trades Are Moving to the Edges of the Price Curve. https://defillama.com/research/spotlight/kalshi-trades-moving-edges-price-curve

Gandhi, A., & Serrano-Padial, R. (2015). Does Belief Heterogeneity Explain Asset Prices: The Case of the Longshot Bias. *Review of Economic Studies*, 82(1), 156–186.

Grossman, S. J., & Stiglitz, J. E. (1980). On the Impossibility of Informationally Efficient Markets. *American Economic Review*, 70(3), 393–408.

Harrison, J. M., & Kreps, D. M. (1978). Speculative Investor Behavior in a Stock Market with Heterogeneous Expectations. *Quarterly Journal of Economics*, 92(2), 323–336.

Kalshi (2026). Fee Schedule. https://kalshi.com/docs/kalshi-fee-schedule.pdf

Levitt, S. D. (2004). Why Are Gambling Markets Organised So Differently from Financial Markets? *Economic Journal*, 114(495), F223–F246.

Manski, C. F. (2006). Interpreting the Predictions of Prediction Markets. *Economics Letters*, 91(3), 425–429.

Moshrefi, N. (2026). Prices, Probabilities, and Parlays: Systematic Bias in Sports Prediction Markets. arXiv:2607.14430.

Ottaviani, M., & Sørensen, P. N. (2008). The Favorite-Longshot Bias: An Overview of the Main Explanations. In D. B. Hausch & W. T. Ziemba (Eds.), *Handbook of Sports and Lottery Markets*. Elsevier.

Page, L., & Clemen, R. T. (2013). Do Prediction Markets Produce Well-Calibrated Probability Forecasts? *Economic Journal*, 123(568), 491–513.

Scheinkman, J. A., & Xiong, W. (2003). Overconfidence and Speculative Bubbles. *Journal of Political Economy*, 111(6), 1183–1219.

Snowberg, E., & Wolfers, J. (2010). Explaining the Favorite–Long Shot Bias: Is It Risk-Love or Misperceptions? *Journal of Political Economy*, 118(4), 723–746.

Wolfers, J., & Zitzewitz, E. (2006). Interpreting Prediction Market Prices as Probabilities. NBER Working Paper 12200.
