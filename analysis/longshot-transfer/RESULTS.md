# Does a longshot correction travel from Kalshi to Polymarket?

**Exploratory matched-game pilot, December 11, 2026**

## Bottom line

**The correction traveled in this sample.** On 143 held-out NBA games, the correction trained on Polymarket lowered Kalshi log loss from **0.2647 to 0.2494** (about **5.8%**). In the reverse direction, the correction trained on Kalshi lowered Polymarket log loss from **0.2645 to 0.2525** (about **4.5%**). Both imported corrections performed about as well as fitting locally. The full-sample log-loss interval excluded no gain for Kalshi, but not for Polymarket. The full-sample Brier intervals included no gain in both directions.

**This does not establish a universal correction.** The venues were pricing the same outcomes, and their median absolute raw-price difference was just **0.8¢**. The large apparent gain in the 3–20¢ tail also came from a holdout in which **none** of the cheap sides won: 0 of 40 on Kalshi and 0 of 38 on Polymarket, with 38 games overlapping. Resampling those dates cannot generate a rare win that was not observed. The resulting tight tail intervals should not be read as precision about the true longshot win rate. There were only two cheap-side wins in each venue's training tail (55 games per venue). A larger, untouched season is the next test.

## Results

Lower scores are better. The same 143 games appear in both full-sample venue rows, so they are not independent replications.

- Matched: 326 of 342 candidate games; 183 training games, 143 later tests on 22 dates.
- Frozen price slopes (1 = no recalibration): Kalshi 1.348, Polymarket 1.377.
- Historical score-only slope per ten points: 3.001.
- Audit: `matched`: 326; `no_fresh_poly_trade`: 12; `no_fresh_kalshi_trade`: 4.

| Test prices | Sample | Metric | Games | Raw | Local correction | Imported correction | Score only | Raw − imported [95% CI] | Imported − local [95% CI] |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| Kalshi | All | Log loss | 143 | 0.2647 | 0.2499 | 0.2494 | 0.2830 | +0.0153 [+0.0020, +0.0270] | -0.0005 [-0.0014, +0.0005] |
| Kalshi | All | Brier | 143 | 0.0851 | 0.0838 | 0.0838 | 0.0937 | +0.0013 [-0.0029, +0.0052] | +0.0000 [-0.0003, +0.0003] |
| Kalshi | 3–20¢ tail | Log loss | 40 | 0.1052 | 0.0543 | 0.0514 | 0.0980 | +0.0538 [+0.0485, +0.0588] | -0.0029 [-0.0033, -0.0025] |
| Kalshi | 3–20¢ tail | Brier | 40 | 0.0122 | 0.0040 | 0.0036 | 0.0126 | +0.0086 [+0.0067, +0.0104] | -0.0004 [-0.0004, -0.0003] |
| Polymarket | All | Log loss | 143 | 0.2645 | 0.2521 | 0.2525 | 0.2830 | +0.0120 [-0.0010, +0.0234] | +0.0004 [-0.0006, +0.0013] |
| Polymarket | All | Brier | 143 | 0.0863 | 0.0853 | 0.0852 | 0.0937 | +0.0010 [-0.0032, +0.0048] | -0.0000 [-0.0004, +0.0002] |
| Polymarket | 3–20¢ tail | Log loss | 38 | 0.1095 | 0.0544 | 0.0574 | 0.1020 | +0.0521 [+0.0474, +0.0567] | +0.0030 [+0.0026, +0.0034] |
| Polymarket | 3–20¢ tail | Brier | 38 | 0.0131 | 0.0040 | 0.0044 | 0.0132 | +0.0088 [+0.0070, +0.0106] | +0.0004 [+0.0003, +0.0005] |

Holdout overlap: 38 games in both tails; 38 on the same cheap side. Median absolute raw-price gap: 0.8¢.

Tail calibration (target-venue price defines the cheap side; interval includes 3¢, excludes 20¢):

| Test prices | Games | Mean raw cheap probability | Mean locally corrected | Mean imported correction | Realized cheap-side win rate |
|---|---:|---:|---:|---:|---:|
| Kalshi | 40 | 9.8% | 5.2% | 5.0% | 0.0% |
| Polymarket | 38 | 10.2% | 5.2% | 5.5% | 0.0% |

## Question and test

A late-game price can rank outcomes sensibly and still be too high for a longshot. This pilot asks whether a simple price-to-probability correction learned on one exchange improves forecasts on another without refitting. It compares identical NBA moneyline outcomes at a common cutoff. It does not estimate a causal effect of trading or identify which exchange mechanism produces any difference.

1. Start from completed NBA regular-season games on ESPN's daily scoreboards, Oct. 20–Dec. 8, 2026 (Eastern dates). Match the same game and home-team-win outcome on Kalshi and Polymarket using both teams and date. Require ESPN's winner to agree with both contracts' settlements. The CSV retains one row per calendar candidate, including any exclusions and their reasons.
2. Anchor each game to the ESPN wall-clock timestamp of the first recorded fourth-quarter play at or below 5:00, requiring it to fall within 4:30–5:00. Round its timestamp down to a common UTC minute. Use prices from the preceding two minutes only. This is a fixed game-clock anchor, not a time computed from market closing or final trades. It is near 5:00, not necessarily exactly 5:00. The conservative minute alignment means the prices may precede the selected play by up to a minute even before accounting for the trade lookback.
3. On Kalshi use the latest completed one-minute candle with positive volume for the home-team contract and take its last trade price. On Polymarket use the median of the latest second's fills, converting away-team fills to home-team-equivalent prices. The Kalshi timestamp is the candle end, not the last fill timestamp. No settlement points from the price-history API are used. Match construction and eligibility do not use which side won, apart from checking that contract outcomes resolve consistently.
4. Fit a separate symmetric logistic correction on each venue using the same matched Oct. 20–Nov. 15 games: `q = logistic(beta × logit(p))`. Inputs are clipped to [0.001, 0.999], beta is nonnegative and capped at 5, and the intercept is zero. Beta of 1 equals the raw price after clipping; beta above 1 reduces small probabilities and increases large ones. The fit weights every game equally and minimizes log loss.
5. Freeze both corrections. On the same Nov. 16–Dec. 8 held-out games, compare raw prices, the local correction, and the correction imported from the other venue. Score both transfer directions. The primary score is log loss; Brier score is a second proper scoring rule. Also report the results on the target venue's 3–20¢ cheap-side subset. Each tail subset is defined by observed prices, not outcomes; a game can qualify on one venue but not the other. The descriptive score-only benchmark uses the last pre-cutoff ESPN score margin and a separate one-parameter logistic fit trained on the same early games.
6. The intervals are percentile intervals from 4,000 paired resamples of held-out Eastern game dates, holding fitted slopes fixed. Positive **raw − imported** means transfer improved on raw prices. Positive **imported − local** means the local correction did better. The intervals do not incorporate training-sample uncertainty or adjust for multiple comparisons.

## Limits

- Exploratory pilot, not a preregistered test. The date split, market-price rules, fit, and scoring code were set before looking at the scored holdout. Some games may have been viewed in earlier exploratory work with different timestamps and samples. This is an out-of-time scoring exercise, not an untouched confirmatory dataset.
- The test covers games both venues listed and traded near the cutoff. It does not generalize automatically to other games, leagues, contract products, or non-sports markets. Equal game weights estimate forecast quality per game, not retail losses or returns.
- Transaction prices can reflect spread crossing, market design, and order flow. Polymarket records blockchain timestamps, and ESPN wall clocks may lag the live action. The exchanges' fills are not guaranteed to be strictly simultaneous. No fees are included because this is a forecast test rather than a trading test.
- The score-only benchmark is intentionally simple. It omits pregame team strength, possession and other game-state information; beating it is not evidence of added value over a strong live win-probability model. A follow-up should use a fresh season, a strong pregame-plus-game-state benchmark, and additional fixed clock cutoffs.

## Reproduce

From this directory, with Python 3.11+:

```sh
python analyze.py
python -m unittest -v
```

The committed game-level CSV is the analysis input. To rebuild it from public endpoints (requires curl and network access, may take several minutes and availability can change):

```sh
python collect.py --cache .cache --output rebuilt.csv
python analyze.py rebuilt.csv
```

Outcomes and wall-clock play-by-play: [ESPN NBA public summary API example](https://site.api.espn.com/apis/site/v2/sports/basketball/nba/summary?event=401909088). Prices: [Kalshi API](https://docs.kalshi.com/), [Polymarket Data API v2](https://data-api.polymarket.com/v2/docs) and [Gamma markets](https://docs.polymarket.com/market-data/overview). Polymarket wallet and transaction identifiers are not included in the CSV.

## Related work

[Moshrefi](https://arxiv.org/abs/2607.14430) estimates time-varying calibration in Kalshi sports. [Nam Anh Le](https://arxiv.org/html/2602.19520#A3) compares separately estimated calibration across Kalshi and Polymarket at much coarser horizons. The object here is the out-of-time performance of a frozen cross-venue correction on matched games, not whether longshot bias exists.

Snapshot SHA-256: `b4cc813b434b00e50b0f0ff9e52f3394236ebc03a572043d0ce2e63852cf3ef3`.
