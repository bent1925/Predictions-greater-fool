# Literature review: do betting platforms profit from creating longshot markets?

Dec 10, 2026 · Ben Thompson

## Summary

**Short answer: the pieces of Ben's idea are each well documented, but nobody has put them together and tested them on a prediction-market exchange.**

- **Settled:** cheap bets are overpriced (the favorite-longshot bias), including on Kalshi, where contracts under 10¢ lose over 60% (Bürgi, Deng & Whelan).
- **Settled:** parlays are the most overpriced and most misjudged bets, and they drive sportsbook profit (Whelan's "Parlay Puzzle": 32% of New Jersey stakes, 65% of profit). Kalshi parlays get more overpriced with more legs (Moshrefi 2026).
- **Settled in other industries:** sellers design products around buyers' love of longshots (structured products, lottery-like warrants, state lotteries).
- **Not found anywhere:** whether a *fee-only exchange* like Kalshi chooses what to list because cheap contracts pay it more fee per dollar; whether new product types like combos add fee revenue or just move it around; and losses broken out by leg count on settled Kalshi combos.

Our own tests (in the ideas doc) fill parts of that gap: combos add fee revenue without cannibalizing straight bets, and cheap combos lose about 64%. Section 6 lays out exactly where they fit.

## 1. The favorite-longshot bias: the oldest finding in betting research

**What it is.** Across horse racing, sports books, betting exchanges and lotteries, cheap bets (longshots) win less often than their price implies, and expensive bets (favorites) win slightly more often. A 5% horse wins maybe 3% of the time. Think of it like a carnival game: the giant prize looks within reach, so people pay more for the shot than it is worth.

**Key papers.**

- **Griffith (1949)** and **Ali (1977)** first documented it in US horse racing. It has been replicated across many markets since.
- **Thaler & Ziemba (1988, *Journal of Economic Perspectives*)** surveyed the evidence and made it a standard "anomaly" in economics.
- **Shin (1991, 1993)** offered a bookmaker-side explanation. A bookmaker who fears better-informed insiders shades longshot prices up to protect themselves. On this view the bias comes partly from the seller.
- **Ottaviani & Sørensen (2008, handbook chapter)** sorted the competing explanations into groups: bettors who love risk, bettors who misjudge small chances, insider information, and limits on how much informed money can push prices.
- **Snowberg & Wolfers (2010, *Journal of Political Economy*)** used exotic horse bets (exactas, trifectas) to tell two of those explanations apart. The data fit **misjudging small probabilities** much better than plain love of risk. This matters for Ben: if the bias is a perception error, it is the kind of thing a platform could exploit by product design.

**Takeaway.** That longshots are overpriced is about as settled as anything in this field. The open questions are why, and who benefits.

## 2. Prediction markets and Kalshi specifically

**The classic view.** Wolfers & Zitzewitz (2004, *Journal of Economic Perspectives*) made the case that prediction market prices are good probability estimates, often better than polls or experts. Most early work studied the Iowa Electronic Markets and Intrade. Even then, Intrade and Betfair data showed the same longshot overpricing seen at the racetrack (for example, overpriced late-game comebacks).

**Kalshi, measured directly.**

- **Bürgi, Deng & Whelan, "Makers and Takers: The Economics of the Kalshi Prediction Market"** (UCD working paper WP25/19, also CESifo and GWU series, 2025-26). This is the main academic study of Kalshi. Using about 46,000 contracts from 2021 to April 2025, they find:
  - Contracts priced under 10¢ lose more than 60% of the money put in.
  - The average buyer return is about −20%. Takers (people who cross the spread) lose about 31%; makers (people who post resting orders) lose about 10%.
  - Their explanation is a mix of disagreement between traders and overweighting of small chances.
- **Moshrefi (Princeton), arXiv 2607.14430 (July 2026).** Uses about 23 million Kalshi sports moneyline trades plus about 12,600 parlay trades. Finds the mispricing shows up mostly near expiry (late in games), and that parlays get more overpriced as legs are added (details in section 3).

**Recent non-academic work.** Industry and press pieces (Gambling Insider, Aug 2026; Predicted, Jun 2026; InGame/SCCG, Sep 2026; Alea Research, Nov 2026) report big losses on cheap Kalshi combos and that combos bring in a share of fees much larger than their share of volume. Alea puts parlays at about 16% of volume but 33% of fees in Oct to Nov 2026. These are useful but not peer reviewed.

**What is missing.** Nobody asks whether Kalshi's choice of which markets to list is shaped by the fee it earns on them. The studies treat the menu of markets as given.

## 3. Parlays (combos): the closest literature to Ben's idea

A parlay is several bets glued together; all must win. Mathematically it is a way to manufacture a longshot out of ordinary bets, the way stacking dominoes turns a few small odds into one tiny one.

- **Whelan, "The Parlay Puzzle: Expected Utility and Multi-Leg Betting"** (UCD WP26/10, May 2026). The most relevant academic paper.
  - Shows that a standard rational bettor (expected utility) would almost never want a parlay: no parlays at all when each leg's win chance is under 1/3, and at most 2 legs when it is under 1/2. Yet the median US parlay has 5 legs.
  - New Jersey data: parlays were 32% of sportsbook stakes but 65% of sportsbook profit in 2025. The house keeps 19.2% of parlay money versus 4.9% on single bets.
  - Notes that sportsbook investor reports openly cite "higher leg counts" as a profit driver. This is the closest anyone comes to stating Ben's platform-incentive point, but it is about sportsbooks, which set their own prices.
- **Moshrefi (arXiv 2607.14430, 2026)** on Kalshi parlays: priced fairly at 2 to 4 legs, then overpriced by about 3% per extra leg (ratio of price to fair value about 1.07 at 8 legs, 1.22 at 10, 1.31 at 11). Parlays win 2 to 10 points below their price.
- **Brown, Grasley & Guido, "Do Sports Bettors Need Consumer Protection? Evidence from a Field Experiment"** (Chicago/Stanford, 2026). 444 heavy US bettors, real account data. Bettors expected to break even but lost 7.5¢ per dollar. Bettors who bet lots of parlays were about **18¢ per dollar more overoptimistic** than others. This is direct evidence that parlays are where bettors' beliefs are most wrong.
- **Davis, Dawson & Krieger (2018, *Journal of Prediction Markets*)** on correlated same-game parlays in college football: books restricted these bets for fear of being beaten, but the authors find books were too cautious and gave up profit. An early sign that parlay supply is a choice platforms make strategically.

**Takeaway.** The literature agrees parlays are the most overpriced and most misjudged product, and that they drive sportsbook profit. What is missing is the same question asked about an exchange, where the platform does not set the price and earns only a fee.

## 4. Bookmaker and exchange design: who sets prices, who earns

- **Levitt (2004, *Economic Journal*), "Why are gambling markets organised so differently from financial markets?"** Bookmakers do not just balance their books; they set prices to exploit predictable bettor biases (for example, shading lines against popular teams). The key idea: a seller who controls prices will tilt them toward bettors' mistakes.
- **Bookmaker margin research** (Shin 1993; later work on how margins are spread across outcomes) finds books load more of their margin onto longshots.
- **Exchanges are different.** On Betfair or Kalshi, the platform does not set prices; traders do. The platform earns a fee per trade. This is closer to a stock exchange, where research on fee design and competition (for example Budish, Lee & Shim on how exchanges compete for order flow) studies fees and speed, not which products get listed.
- **Kalshi's fee formula** (0.07 × contracts × P × (1−P)) means fee per dollar staked is 0.07 × (1−P). A 10¢ contract pays about 6.3¢ of fee per dollar; a 50¢ contract pays 3.5¢. I did not find any paper that studies how this formula shapes what an exchange chooses to list.

**Takeaway.** For bookmakers, "the house tilts the game toward bettor mistakes" is established (Levitt). For exchanges, the question has not been asked, because the usual assumption is that a fee-only exchange is neutral about what gets traded. Ben's idea challenges that assumption: a fee that is bigger per dollar on cheap contracts gives the exchange a reason to favor products that make cheap contracts.

## 5. Products designed around customer mistakes (outside betting)

This is the economics literature closest in spirit to Ben's idea: firms invent products that sell well *because* buyers misjudge them.

- **Gabaix & Laibson (2006, *Quarterly Journal of Economics*), "Shrouded attributes."** Firms can profit by hiding costs that naive customers overlook, and competition does not necessarily remove this. Analogy: the cheap printer with expensive ink.
- **Henderson & Pearson (2011, *Journal of Financial Economics*), "The dark side of financial innovation."** Retail structured products from banks were priced about 8% above fair value; they were designed for buyers who misjudged them.
- **Li, Subrahmanyam & Yang (2018, *Journal of Financial Economics*).** Hong Kong issuers of lottery-like callable bull/bear contracts created more of them when investors wanted gambling-like payoffs, and investors lost heavily. This is the closest template for Ben's test: issuance (product creation) responding to demand for longshots.
- **Bryzgalova, Pavlova & Sikorskaya (2023, *Journal of Finance*), "Retail trading in options and the rise of the big three wholesalers."** Retail traders pile into cheap, short-dated, lottery-like options and lose money, while the firms handling their orders profit from the flow.
- **Lottery design** (Clotfelter & Cook; Garrett & Sobel; Walker 1998, *Economic Journal*). States design lotteries with giant jackpots and skewed payouts because sales respond to the size of the top prize, not the average return. A government "platform" choosing longshot-heavy designs to grow sales.

**Takeaway.** "Sellers design products around buyers' love of longshots" is well documented in finance and lotteries. Ben's idea extends it to prediction-market exchanges, where it has not been tested.

## 6. Gaps, and where Ben's tests fit

| Question | Prior literature | Our tests (Dec 2026) |
| --- | --- | --- |
| Are cheap Kalshi contracts overpriced? | Yes (Bürgi, Deng & Whelan) | Confirmed late in NBA games: 3-20¢ lines about −4¢ vs price |
| Are Kalshi combos overpriced? | Yes, rising with legs (Moshrefi); press reports of big losses | Buyers lost about 25% overall, about 64% under 10¢, 32-46% at 4+ legs |
| Does a fee-only exchange earn more from longshot products? | Not studied | Yes by formula and in data: combos \~5.2¢ fee per cheap-side $ vs \~4.3¢ straight NFL |
| Did combos grow fees or just move them? | Not studied | Mostly added: NFL straight fees still up \~42% year over year; combos added about as much again |
| Does the exchange create longshot lines mid-game to chase fees? | Not studied | No: new in-game lines are rare and not more overpriced than existing ones |
| Does the platform *intend* this? | Sportsbooks say so in investor reports (cited by Whelan) | Not testable from prices; needs filings or statements |

**What would be new if written up.**

1. **The framing.** Treating a fee-only exchange as an actor with a reason to favor longshot products. Prior work assumes exchanges are neutral pipes.
2. **The cannibalization test.** No one has checked whether combos replaced straight-bet volume. Our NFL Sunday comparison is a first, rough answer.
3. **Leg-count losses on settled combos** across a broad sample.

**Honest limits.** Our samples are thin (hour-long slices, four NFL Sundays per year), fees are estimated from the formula rather than reported, and showing the platform gains is not the same as showing it designed for that gain. An analogy: we can show the casino profits from the slot machines by the door, but not that it put them there on purpose. A stronger test would date product launches from Kalshi's CFTC self-certification filings and check whether new listings lean toward cheap contracts.

**Suggested citations to anchor a paper:** Snowberg & Wolfers (why the bias exists), Bürgi, Deng & Whelan (Kalshi), Whelan (parlays), Moshrefi (Kalshi parlays), Brown, Grasley & Guido (bettor beliefs about parlays), Levitt (bookmakers exploit bias), Li, Subrahmanyam & Yang (issuance catering to lottery demand).

## References

Links where I found them; check versions before citing, since several are 2026 working papers.

- Ali, M. (1977). Probability and utility estimates for racetrack bettors. *Journal of Political Economy*.
- Brown, M., Grasley, N. & Guido, M. (2026). Do sports bettors need consumer protection? Evidence from a field experiment. Working paper. [PDF](https://mattbrownecon.github.io/assets/papers/jmp/sportsbetting.pdf)
- Bryzgalova, S., Pavlova, A. & Sikorskaya, T. (2023). Retail trading in options and the rise of the big three wholesalers. *Journal of Finance*.
- Budish, E., Lee, R. & Shim, J. (2024). A theory of stock exchange competition and innovation. *Journal of Political Economy*.
- Bürgi, C., Deng, W. & Whelan, K. (2025). Makers and takers: The economics of the Kalshi prediction market. UCD Centre for Economic Research WP25/19.
- Clotfelter, C. & Cook, P. (1989). *Selling Hope: State Lotteries in America*. Harvard University Press.
- Davis, J., Dawson, J. & Krieger, K. (2018). Correlated parlay betting: An analysis of betting market profitability scenarios in college football. *Journal of Prediction Markets* 12(2). [Link](https://ircommons.uwf.edu/esploro/outputs/journalArticle/Correlated-parlay-betting-An-analysis-of/99380090298406600)
- Gabaix, X. & Laibson, D. (2006). Shrouded attributes, consumer myopia, and information suppression in competitive markets. *Quarterly Journal of Economics*.
- Garrett, T. & Sobel, R. (1999). Gamblers favor skewness, not risk. *Economics Letters*.
- Griffith, R. (1949). Odds adjustments by American horse-race bettors. *American Journal of Psychology*.
- Henderson, B. & Pearson, N. (2011). The dark side of financial innovation: A case study of the pricing of a retail financial product. *Journal of Financial Economics*.
- Levitt, S. (2004). Why are gambling markets organised so differently from financial markets? *Economic Journal*.
- Li, X., Subrahmanyam, A. & Yang, X. (2018). Can financial innovation succeed by catering to behavioral preferences? Evidence from a callable options market. *Journal of Financial Economics*.
- Moshrefi (2026). Kalshi moneyline and parlay pricing. arXiv 2607.14430.
- Ottaviani, M. & Sørensen, P. (2008). The favorite-longshot bias: An overview of the main explanations. In *Handbook of Sports and Lottery Markets*.
- Shin, H. S. (1991, 1993). Optimal betting odds against insider traders; Measuring the incidence of insider trading in a market for state-contingent claims. *Economic Journal*.
- Snowberg, E. & Wolfers, J. (2010). Explaining the favorite-longshot bias: Is it risk-love or misperceptions? *Journal of Political Economy*.
- Thaler, R. & Ziemba, W. (1988). Anomalies: Parimutuel betting markets: Racetracks and lotteries. *Journal of Economic Perspectives*.
- Walker, I. (1998). The economic analysis of lotteries. *Economic Policy*.
- Whelan, K. (2026). The parlay puzzle: Expected utility and multi-leg betting. UCD Centre for Economic Research WP26/10.
- Wolfers, J. & Zitzewitz, E. (2004). Prediction markets. *Journal of Economic Perspectives*.

**Industry and press (not peer reviewed):** Gambling Insider (Aug 2026), Predicted (Jun 2026), InGame/SCCG (Sep 2026), Alea Research via KuCoin (Nov 2026). Details in the ideas doc's prior-work section.
