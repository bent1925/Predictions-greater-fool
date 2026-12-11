# Do longshot products contaminate other markets?

Dec 10, 2026 (updated Dec 11, 2026). Markdown copy of the Claude Doc at https://claude.ai/artifact/GcmrxQJYa8kE2hJDXSPgFd

## Short answer

Think of combos as a new slot machine placed in a casino that already has card tables. The question is whether the slot machine changes the card tables.

- **Volume: no sign of combos replacing single-game betting.** On Kalshi, straight NFL contracts grew 57% year over year on comparable Sundays while combos were added on top. Polymarket NFL core lines also grew. Combos look like new money, not money moved from other markets.
- **People: yes, there is a shared crowd.** On Polymarket, wallets that buy combos put about 1.3 times as much of their single-game money into longshots (under 20¢) as wallets that never buy combos. They make up 32% of single-game dollars but 41% of single-game longshot dollars. Longshots are still only about 2% of single-game money, though.
- **Parlay buyers get more longshot-heavy, but it's unclear that combos cause it.** In a sample of about 11,000 Polymarket wallets across seven leagues, people who joined after combos launched are no more longshot-heavy than earlier users, and staying longer barely changes anyone. But after someone buys their first parlay, their single-game longshot share rises by about 45% (+2.0 points on a \~4.5% base, range +1.4 to +2.7) and stays up. There's only a small rise beforehand. Three checks back this up. A first bet in some other new kind of market doesn't raise longshot share (it dips slightly). The heaviest parlay users shift the most (+3.6 points vs +1.1 for light users). And 87% of the extra longshot money goes to games that aren't in their parlays. But the cleanest test cuts the other way. When MLB got combos mid-season, MLB bettors as a group did not shift toward longshots in their baseball bets, compared with the same weeks a year earlier. So much of the jump may be people already heading toward long odds choosing to try parlays.
- **Prices: no direct push.** Big combos don't move their legs' prices on either Kalshi or Polymarket. Three more price tests, written down before running them, also came back no: Kalshi's cheap sides didn't get pricier than Polymarket's on the same games once Kalshi's combos grew, Kalshi's spreads narrowed, and heavily used combo legs aren't overpriced. Late-game NBA longshots on Polymarket got about 4¢ more overpriced after combos launched, but NHL did not change, so that can't be pinned on combos.

## The question

The profit motive is not in doubt. Kalshi charges 0.07 × P × (1 − P) per contract, which works out to 0.07 × (1 − P) per dollar spent, so a dollar spent on a 5¢ contract pays about three times the fee of a dollar spent on a 70¢ contract. Polymarket's sports fee has the same shape. Longshot-heavy products like combos (parlays) are good business for both exchanges, and combos grew from nothing to most of Kalshi's contracts within a year.

This doc asks what happens next. When an exchange adds a product that attracts longshot buyers, does their demand stay inside that product, or does it leak into the ordinary single-game markets and make those less accurate too? Think of a casino that adds slot machines. The question isn't whether slots make money. It's whether the slot crowd wanders over to the poker tables and changes how those games play.

Leakage can happen through three channels, and each gets its own test:

1. **Volume.** Do combos pull bettors away from single-game markets, or bring in new money?
2. **People.** Do combo buyers also buy longshots in single-game markets?
3. **Prices.** Do single-game prices drift toward what combo buyers want?

## Channel 1: volume

**Result: combos added new trading instead of replacing it, on both exchanges.** So the combo crowd is largely new money, which is what makes the next two channels worth checking.

|  | Kalshi | Polymarket |
| --- | --- | --- |
| Comparison | NFL Sunday afternoons, 2025 season vs 2026 season (same time windows) | NFL games, weeks 0–12 of the 2025 vs 2026 seasons |
| Combos at the start | almost none (launched Sep 2025) | none (launched mid-2026) |
| Single-game volume, 2026 vs 2025 | contracts +57% (95% range −4% to +189%); fees +42% | moneyline + spread + total dollars per game: median week +36% (range −40% to +309%) |
| Combos on top | added about as much in fees as all straight NFL bets | about 1% of volume |

If combos had pulled bettors out of single-game markets, those markets would have shrunk. They grew on both exchanges.

**Caveats.** Both exchanges were growing fast, so growth in single-game markets doesn't prove combos helped. On Polymarket, the year-over-year gain faded from mid-October 2026 and turned negative in week 12, so a late-season squeeze can't be ruled out yet. Scripts: `polymarket_nfl_cannibalization.py`; Kalshi numbers come from the historical trades feed, sampled in 10-second windows.

## Channel 2: people

**Result: the crowds overlap. Combo buyers put a larger share of their single-game money on longshots than other traders do. But longshots are a small slice of single-game money for everyone.**

This test works on Polymarket only, because Polymarket shows which wallet made each trade and Kalshi doesn't. I took every trade in 224 NBA, NFL and NHL moneyline markets that settled Nov 16 to Dec 9, 2026 (about $120M of buying from 20,168 wallets). Then I checked each wallet for parlays it had bought.

|  | Wallets with no parlays | Parlay buyers |
| --- | --- | --- |
| Wallets | 14,425 | 5,743 |
| Single-game dollars spent | $80.8M | $37.5M |
| Share of those dollars spent on sides priced under 20¢ | 1.8% | 2.7% |
| Same, averaged across wallets (wallets with $20+) | 4.3% | 5.7% |
| Wallets that bought any side under 20¢ | 25% | 32% |

The average parlay buyer spends about 1.3 times as large a share on single-game longshots (95% range 1.16 to 1.47). Counted in dollars, the ratio is about 1.5, but that range runs from 0.98 to 2.2 because a few large wallets dominate. Parlay buyers make up 32% of single-game buying overall and 41% of single-game longshot buying.

**What this does and doesn't show.** The same people do carry a taste for long odds into the ordinary markets. But this can't tell whether parlays created that taste or just attracted people who already had it. And longshots are only about 2% of single-game money, so even a big shift in that crowd moves little money. I left out returns: a few NFL comebacks paid some wallets 40 times their stake, which swamps everything else in a sample this size.

Script: `polymarket_combo_buyers_single_game.py`. Data: `data/polymarket_wallets_single_game_buys.csv`, with wallet addresses replaced by a hash.

## Channel 3: prices

**Result: mixed. In the NBA, late-game longshots got more overpriced after Polymarket added combos. In the NHL, nothing changed.**

The test compares the same stretch of two seasons on Polymarket: Oct 20 to Dec 10 of 2025, before Polymarket had combos, and the same weeks in 2026, after combos launched in mid-2026. For each game's moneyline, I took the cheap side (priced 3 to 20¢) 30 and 15 minutes before the end of the game and checked how often it won. Both years use exactly the same method: prices come from actual trades, and the game's end comes from the last trade that still showed real doubt.

Won minus price, in cents (negative means buyers overpaid). Brackets are 95% ranges from resampling games.

|  | 2025 (no combos) | 2026 (combos live) | Change |
| --- | --- | --- | --- |
| NBA, 30 min before end | −1.7¢ | −6.4¢ | −4.7¢ \[−10.5, +0.5\] |
| NBA, 15 min before end | −4.6¢ | −8.2¢ | −3.6¢ \[−7.3, −0.5\] |
| NHL, 30 min before end | −0.6¢ | +1.2¢ | +1.7¢ \[−5.4, +8.2\] |
| NHL, 15 min before end | −0.6¢ | −1.2¢ | −0.5¢ \[−6.2, +5.1\] |

About 150 to 200 games go into each cell. I checked that the timing method didn't drift: the end of the game lands at the same point (a median of 142 to 143 minutes after tip-off) in both NBA seasons.

**Why this is weak evidence either way.** A lot changed on Polymarket between the two seasons besides combos: many more users, a new sports fee, and its US exchange. Any of those could explain the NBA shift. And with only one league moving, this could be chance or something specific to basketball. The NBA result is consistent with contamination, but it doesn't prove it.

**Kalshi.** I tried the same before-and-after comparison on Kalshi but couldn't use it. In 2025, Kalshi's game markets closed well after the final whistle, so "15 minutes before close" often landed after the game was already over. Fixing that means pulling much longer price histories per game, which I haven't done.

Script: `polymarket_late_before_after_combos.py`. Data: `data/polymarket_late_moneyline_2025_vs_2026.tsv`.

## Follow-up: does the crowd come to the combos, or do combos change the crowd?

Channel 2 showed that combo buyers lean toward longshots in single games. That can happen in two ways. Combos could **attract** people who already liked long odds. Or combos could **change** people, so that someone who starts buying parlays then takes more longshots elsewhere too. Think of a casino that adds slot machines. Does it draw in gamblers who were already reckless, or does playing the slots make ordinary visitors bet more recklessly at the card tables?

This section follows Polymarket wallets month by month. I sampled 748 single-game events from Oct 2025 to Nov 2026 (NBA, NFL, NHL, MLB, college basketball, college football and soccer, up to 11 per league per month) and took about 25 buyers from each, for 12,007 wallets. Then I pulled each wallet's full trading history and every parlay it bought. For each wallet and month, the measure is the share of its single-game buying that went to sides priced under 20¢ (its "longshot share"). It averages about 4.5%. I dropped 1,026 wallets with more than 10,000 trades, which are mostly bots, and 155 that spent under $50, leaving 10,826.

An earlier run on 3,481 wallets from the four pro leagues gave the same answers with wider ranges. The numbers below replace it.

### Summary

Changes are in percentage points of longshot share, on a base of about 4.5%. Brackets are 95% ranges from resampling wallets.

| Test | All wallets | US pro leagues | College | Soccer |
| --- | --- | --- | --- | --- |
| A. Joined after combos launched vs before (first two months) | +0.3 \[−0.3, +0.9\] | +0.1 \[−0.6, +0.9\] | +1.4 \[−0.3, +3.4\] | −0.1 \[−1.3, +0.9\] |
| B. 6–11 months after joining vs first month | +0.5 \[0.0, +1.1\] | +0.4 \[−0.3, +1.2\] | +0.7 \[−0.4, +2.1\] | +0.8 \[−0.4, +1.9\] |
| C. After first parlay vs before, minus other wallets | **+2.0 \[+1.4, +2.7\]** | **+2.3 \[+1.5, +3.3\]** | +1.1 \[−1.0, +3.2\] | **+1.8 \[+0.6, +3.1\]** |
| Wallets | 10,826 | 6,839 | 1,869 | 2,118 |

(The sport is the one the wallet was sampled from. Its longshot share counts all its single-game betting, whatever the sport.)

### Test A: are the people who arrived after combos launched riskier?

**No.** Polymarket's combos went live in June 2026. In their first two months, people who joined from July to November 2026 put 4.3% of their single-game money on longshots. People who joined from October 2025 to May 2026 put 4.0%. The difference is +0.3 points (range −0.3 to +0.9), so the arrivals after the launch were at most about a fifth more longshot-heavy, and probably not at all. College is the one group that leans higher (+1.4), but its range includes zero.

### Test B: do people get riskier the longer they stay?

**Barely, if at all.** Six to eleven months after joining, a wallet's longshot share is 0.5 points higher than in its first month (range 0.0 to +1.1, 2,692 wallets that were still active). That's on the edge of zero and small. It also can't be cleanly separated from the calendar, because "six months after joining" falls in a different season for each person. It only covers people who stayed.

### Test C: does buying a first parlay change how someone bets on single games?

**Yes, and the bigger sample makes it clearer.** For each wallet that bought its first parlay, I compared its single-game longshot share with that of wallets that never bought a parlay, in the same calendar months. Below is the gap relative to the three months before the first parlay, in percentage points.

| Months from first parlay | −6 | −5 | −4 | −3 | −2 | −1 | 0 | +1 | +2 | +3 | +4 | +5 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Change in longshot share | −0.6 | −0.3 | −0.4 | +0.2 | 0.0 | −0.2 | +0.6 | **+2.2** | **+1.7** | **+1.2** | **+2.0** | **+1.2** |
| 95% range | −1.3 to +0.1 | −1.0 to +0.5 | −1.0 to +0.1 | −0.1 to +0.5 | −0.2 to +0.3 | −0.4 to +0.1 | +0.1 to +1.2 | +1.5 to +3.0 | +1.1 to +2.4 | +0.6 to +1.8 | +1.1 to +3.0 | +0.4 to +2.3 |
| Wallets | 908 | 1,021 | 1,100 | 1,257 | 1,384 | 1,618 | 1,750 | 1,420 | 1,039 | 880 | 786 | 599 |

Averaged over the three months after, the gap is **+2.0 points (range +1.4 to +2.7)**. On a 4.5% base, that's about 45% more longshot buying, and it lasts at least five months. It holds in the pro leagues (+2.3) and in soccer (+1.8). College points the same way but is too small a sample to tell. If I also drop the wallets that sell back more than half of what they buy, which behave more like traders than bettors, the gap is +1.25 points (range +0.2 to +2.2) on a lower base of 3.2%, so still about 40% more.

There's a small rise beforehand. Months −6 to −4 sit about 0.6 points below months −3 to −1 (range −1.1 to 0.0). So some people were already drifting toward long odds before their first parlay. But that drift is about a quarter of the size of the jump that comes with the first parlay. The jump arrives in the month of the parlay and the month after. That points toward parlays changing behavior, with some people who were already heading that way.

Most first parlays came in June and July 2026, during the launch and the World Cup. The comparison wallets are measured in the same months, so the season itself is accounted for.

### Does a big win explain it?

One worry is that something else changes in a person's life at the same moment and causes both the first parlay and the riskier single-game bets. The most obvious candidate is a big win. Someone hits a large payout, feels flush ("playing with house money"), and starts taking bigger swings everywhere. If that were the story, the parlay would just be along for the ride.

To check, I pulled every payout each wallet collected (Polymarket's redemption history) and marked a **big-win month** as one where the wallet's profit was at least $100 and at least as large as its usual monthly spending. Profit here is payouts plus single-game sales minus all buying. That happens in about 9% of active wallet-months.

|  | Wallets | Change in longshot share (points) |
| --- | --- | --- |
| First parlay, **no** big win in the two months before | 1,355 | **+2.0 \[+1.2, +2.7\]** |
| First parlay, big win in the two months before | 166 | +2.2 \[+0.5, +4.1\] |
| No parlay ever, after their first big win | 758 | +0.9 \[0.0, +1.8\] |
| No parlay ever, after any big win | 2,753 | +1.0 \[+0.6, +1.4\] |

Three things come out of this:

1. **Big wins don't come before first parlays more than usual.** Only 11% of parlay starters had a big win in the two months before, which is no more than you'd expect by chance.
2. **The parlay effect is just as large without a win.** For the 89% of parlay starters with no recent big win, longshot share still rises 2.0 points.
3. **Wins do matter a bit on their own.** People who never buy parlays get about 1 point riskier after a big win. That's the house-money effect, and it's real, but it's about half the parlay effect and it doesn't explain it.

Using a stricter definition (profit at least $250 and twice normal monthly spending) gives the same answers: +2.0 for parlay starters with no recent win and +1.1 after wins for people who never buy parlays.

Two limits. Profit misses sales in non-sports markets, so some wins are missed. And this rules out only one alternative explanation. Others, like a change in someone's job or mood, can't be seen in this data.

### Is it just trying something new?

Another worry is that a first parlay is just one example of someone branching out, and that anyone who tries a new kind of market starts swinging bigger everywhere. To check, I ran the same test on a different "first": the first month a wallet put $20 or more into a market that isn't a single game (politics, crypto, season-long futures and so on). I only counted wallets that had none of those in their first month. Think of it as a placebo pill in a drug trial: if the fake pill works as well as the real one, the real one isn't doing anything special.

|  | Wallets | Change in longshot share (points) |
| --- | --- | --- |
| First parlay (for comparison) | 1,521 | **+2.0 \[+1.4, +2.8\]** |
| First other new market, wallets that never bought a parlay | 904 | −0.8 \[−1.6, −0.02\] |
| First other new market, all wallets, at least 3 months from any first parlay | 1,093 | −0.9 \[−1.6, −0.2\] |

**The placebo does nothing, or slightly the opposite.** Trying a new kind of market doesn't make people riskier in single games. If anything they get a little less risky, perhaps because some of their attention and money moves elsewhere. So the jump after a first parlay is about parlays, not about branching out. One caveat: "other markets" is a broad bucket, so this is a rough placebo.

### Do heavier parlay users shift more?

If parlays cause the shift, people who use them more should shift more, the way a bigger dose of a drug should have a bigger effect. I split parlay starters into three equal groups by how much they used parlays in their first three months, measured three ways.

| Measured by | Light third | Middle third | Heavy third | Heavy minus light |
| --- | --- | --- | --- | --- |
| Number of parlays | 1–4: +1.5 \[+0.3, +2.8\] | 4–19: +1.4 \[+0.3, +2.5\] | 19+: +3.2 \[+2.1, +4.5\] | +1.7 \[−0.1, +3.5\] |
| Parlay dollars | up to $105: +1.4 \[+0.4, +2.5\] | $106–902: +2.3 \[+1.1, +3.6\] | $903+: +2.4 \[+1.3, +3.6\] | — |
| Parlay dollars as a share of single-game dollars | up to 1%: +1.1 \[+0.3, +2.0\] | 1–9%: +1.3 \[+0.3, +2.4\] | over 9%: +3.6 \[+2.2, +5.2\] | **+2.5 \[+0.8, +4.2\]** |

**Yes.** The clearest pattern is when parlays are a bigger part of someone's betting. People whose parlay spending is more than 9% of their single-game spending shift +3.6 points, about three times the +1.1 of people who only dabble, and that gap is clearly above zero. Counting parlays shows the same pattern, though there the gap between heaviest and lightest just misses the usual bar. The shift doesn't climb smoothly: the light and middle groups look alike and the heavy third pulls away.

This fits parlays causing the shift, but doesn't prove it. Heavy parlay users may differ in other ways, and how many parlays someone buys is partly a result of the same taste for long odds.

### Is it just their own parlay legs?

There's a mechanical way the shift could appear without anyone's taste changing. Someone who builds a parlay might also bet some of its legs one at a time, and parlay legs are often underdogs. Then the "extra longshots" would just be the parlay showing up twice, like someone who buys a lottery ticket and also buys the same numbers on a scratch card. The more interesting kind of contamination is longshots in games that have nothing to do with their parlays.

For all 2,457 parlay starters, I pulled every single-game bet from three months before to four months after their first parlay, and every parlay with its legs. Each single-game bet was labelled as one of three kinds: the same market as one of their parlay legs, a different market in a game from one of their parlays, or an unrelated game. A bet only counted as linked to a parlay if it came within 3 days of that parlay.

|  | Change in longshot share (points) |
| --- | --- |
| All single-game bets (same as Test C) | +2.0 \[+1.4, +2.7\] |
| Leaving out bets on the exact markets in their parlays | +2.2 \[+1.6, +2.9\] |
| Leaving out every bet on a game that was in one of their parlays | **+1.7 \[+1.0, +2.3\]** |

**Mostly not mechanical.** After the first parlay, 87% of these wallets' single-game longshot dollars went to games that weren't in any of their parlays. Leaving out every bet on their own parlay games still leaves +1.7 points, about 80% of the full effect. So most of the shift is people taking longshots in unrelated games, which is the change-in-taste version of the story.

I also checked that parlays aren't being recorded as single-game trades, which would double-count them. Only 4% of parlays have any single-game buy in one of their leg markets within 2 minutes of the parlay. That's what you'd expect if a few people sometimes bet a leg by hand, not if every parlay were logged twice.

The first line matches Test C exactly (same 1,521 wallets, same +2.0), so the fresh pull lines up with the earlier one. Script: `browser/polymarket_parlay_leg_overlap.js`.

### A natural experiment: MLB got combos mid-season

Every test above compares people who *chose* to try parlays with people who didn't. That leaves a nagging problem: people who were about to start chasing long odds anyway may be exactly the ones who try parlays. A cleaner test looks at everyone who suddenly *could* buy combos, whether or not they did. Think of a new casino opening in town: to see if it changes the town, you compare the whole town before and after, not just the people who walked in.

Polymarket's rollout gives one such moment. Most sports got combos when their season started (NFL in August, NHL in late September, NBA in October 2026), so there's no before-and-after within a season. But **MLB got combos in the middle of its season, around June 22, 2026**, along with tennis and the WNBA. (I dated each sport by the earliest parlay leg in the 95,829 parlays already pulled. World Cup combos came first, on June 10.)

So I took people who bet on MLB games in April to early June, and compared the share of their buying that went to longshots before combos (April 1 to June 9) and after (June 22 to September 21). Summer naturally changes things, like trade deadlines and teams falling out of the race, so I ran the same comparison for MLB bettors in the same weeks of 2025, when there were no combos at all. The effect is the 2026 change minus the 2025 change. About a third of the 2026 group bought a parlay in the summer.

|  | 2025 (no combos) | 2026 (combos from Jun 22) | Effect | Per parlay buyer |
| --- | --- | --- | --- | --- |
| Longshot share of **MLB** bets, change spring to summer | +0.3 | +0.1 | **−0.2 \[−0.9, +0.5\]** | −0.4 \[−2.5, +1.5\] |
| Longshot share of **all single-game** bets, change spring to summer | −0.3 | +1.3 | +1.6 \[+0.9, +2.2\] | +4.7 \[+2.7, +6.7\] |
| Wallets | 1,426 (MLB) / 1,681 (all) | 732 (MLB) / 1,018 (all) |  |  |

**In baseball bets, nothing changed.** When combos became available, MLB bettors as a group did not move toward longshots in their MLB betting, compared with the same weeks a year earlier. Scaled up to the third who bought parlays, the range tops out at +1.5 points, so a 2-point jump per parlay buyer in these bets is unlikely.

**Across all single-game bets, there was a rise, but it's probably not combos.** It's too big: +4.7 points per parlay buyer, more than twice the Test C effect. And it shows up among people who never bought a parlay too (+1.0 in 2026 vs −0.3 in 2025). The likely cause is what was on offer in summer 2026: the men's World Cup, whose three-way soccer markets have many sides under 20¢, along with much more tennis and esports. Summer 2025 only had the smaller Club World Cup. I can't separate those from combos with this data.

**What this means for Test C.** Within 2026, the people who bought parlays did shift more in their MLB bets than those who didn't (+1.1 vs −0.4), the same pattern as Test C. But the group as a whole didn't move. That's what you'd expect if much of the Test C jump comes from *who chooses* to try parlays (people already drifting toward long odds) rather than from parlays changing them. It's one sport and one summer, and the range can't rule out a smaller real effect of about 1 point per parlay buyer. But it's the cleanest test here, and it points against a large causal effect.

**Tennis and the WNBA.** Both also got combos mid-season (about June 22 for tennis, June 25 for the WNBA), so I ran the same test on them. The problem is that Polymarket's 2025 tennis and WNBA markets were tiny, which leaves only 238 tennis and 102 WNBA bettors in the 2025 comparison group. The answers are too noisy to say much alone.

| Change in longshot share of bets on the bettor's own sport (points) | Effect | Per parlay buyer |
| --- | --- | --- |
| MLB | −0.2 \[−0.9, +0.5\] | −0.4 \[−2.5, +1.5\] |
| Tennis | +0.2 \[−2.3, +2.6\] | +0.7 \[−6.4, +7.3\] |
| WNBA | −0.4 \[−3.1, +2.6\] | −1.1 \[−8.5, +7.0\] |
| **All three combined** | **−0.1 \[−0.8, +0.6\]** | **−0.4 \[−2.4, +1.6\]** |

Neither sport contradicts MLB: both are near zero, with wide ranges. Combined, the answer is the same as MLB alone, because MLB carries most of the weight. Across all single-game bets, all three show a summer-2026 rise that also appears among people who never bought a parlay, which again points to the bigger summer menu rather than combos.

Script: `browser/polymarket_mlb_rollout.js`.

### Test D: do big combos push their legs' prices?

This is the hedging check. If whoever sells a big combo covers it by buying the legs, the legs' prices should rise right after the combo is bought.

**No sign of it on either exchange.**

- **Kalshi:** 131 combos of $300 or more from 24 sample hours (Oct 18 – Dec 9, 2026), with 827 legs. For legs whose price was steady in the hour before (mostly games not yet started), the bought side moved +0.05¢ in the 15 minutes after the combo (95% range −0.37 to +0.48) and −0.07¢ after 30 minutes. For combos of $1,000 or more, −0.17¢ after 15 minutes (range −1.15 to +0.72). Including legs already in play, prices drifted toward the buyer's side by about the same amount before the purchase as after it. Buyers pick legs that are already moving their way, but nothing extra happens at the moment of the purchase.
- **Polymarket:** 795 combos of $100 or more bought Oct 20 – Dec 10, 2026, by the sampled wallets. That's the only stretch where Polymarket keeps 5-minute price history. For legs whose game started at least an hour after the purchase (1,312 legs), the bought side moved −0.01¢ after 15 minutes (range −0.03 to +0.01) and −0.03¢ after 30 minutes. For combos of $500 or more, the move was −0.02¢ (range −0.07 to +0.03).

These are tight ranges around zero. Even large combos don't leave a footprint on their legs' prices, so if combo sellers hedge, they do it in a way that doesn't move prices, or not at all.

Code for these tests runs in the browser (both exchanges block the server I work from): `browser/polymarket_wallet_risk_big.js` (Tests A–C, larger sample, big-win check, placebo and dose checks in robust()), `browser/polymarket_wallet_risk.js` (first run and Test D on Polymarket) and `browser/kalshi_combo_leg_drift.js`. Results: `data/risky_gamblers_results_big.json` and `data/risky_gamblers_results.json`.

## Planned price tests (written Dec 11, 2026, before running them)

The tests above found no sign that combos change people, and no sign that single big combos move prices. Three routes are still untested, and they act on single-game prices directly. To avoid fishing for a result, each test's measure, sample and "yes" threshold is fixed here before any data is pulled. Every result will be reported, whether null or not. Anything not listed here will be labelled exploratory.

### Planned test 1: Kalshi vs Polymarket on the same games

**Idea.** Kalshi added combos in September 2025, and they grew to most of its contracts by fall 2026. Polymarket had none until June 2026, and even then combos are about 1% of its volume. The same NBA and NHL games trade on both. If combos make single-game longshots dearer, Kalshi's longshots should get dearer *relative to Polymarket's on the same game* once Kalshi has combos. Comparing the two exchanges on the same game cancels out everything about the game itself.

- **Periods.** P0: Jan 15 to Apr 13, 2025 (no combos on either exchange). P1: Jan 5 to Apr 12, 2026 (Kalshi combos, roughly 5 to 20% of its contracts; Polymarket none). P2: Oct 21 to Dec 10, 2026 (Kalshi combos most of its contracts; Polymarket about 1%).
- **Games.** NBA and NHL regular-season games listed on both exchanges. Up to 200 games per league per period, chosen at random.
- **Times.** Late game: 15 minutes before the game's end. The end is found from Polymarket's last trade that still showed doubt, as in Channel 3. Pregame: 60 minutes before the scheduled start.
- **Cheap side.** The team whose average price across the two exchanges is 3 to 25¢ at that time.
- **Price.** The last trade at or before that time on each exchange, if it is within the previous 10 minutes. Otherwise the game is dropped at that time.
- **Measure.** Gap = Kalshi price minus Polymarket price for the cheap side, in cents.
- **Primary result.** Late-game gap in P1 minus late-game gap in P0, NBA and NHL pooled, with a 95% range from resampling games. **"Yes" = the range is entirely above zero.** Same months a year apart; only Kalshi gained combos in between.
- **Secondary.** The same for pregame. Each league separately. P2 minus P0. Won-minus-price for the cheap side on each exchange in each period.
- **Known weaknesses.** Both exchanges changed in other ways between periods, including new users and Polymarket's fees. Kalshi's combo share in P1 was still modest.

**Change to the plan, made before pulling any prices.** Kalshi's NBA and NHL game markets only start in mid-April 2025, at the playoffs, so the planned P0 (Jan to Apr 2025 regular season) doesn't exist. The primary comparison becomes the **playoffs**: P0 = Apr 15 to Jun 9, 2025 (no combos anywhere) vs P1 = Apr 15 to Jun 9, 2026 (Kalshi combos, roughly 20% of its contracts; Polymarket none for these sports). Same time of year, same kind of games, a year apart. Everything else (times, cheap side, prices, measure, "yes" threshold) is unchanged. The regular-season comparison of Jan 5 to Apr 12, 2026 against Oct 21 to Dec 10, 2026 stays as a secondary result. Test 2 uses the same playoff periods.

### Planned test 2: did single-game spreads widen on Kalshi?

**Idea.** Kalshi combos are priced by the same market makers who quote single games. If their money and attention moved to combos, the gap between the best buy and sell price (the spread) on single games should widen.

- **Sample.** The same Kalshi NBA and NHL moneyline markets as test 1, periods P0 and P1.
- **Measure.** Bid-ask spread in cents from Kalshi's minute quotes, at 60 minutes before the start and at the game's midpoint.
- **Primary result.** Average spread in P1 minus P0, pooled, with a 95% range from resampling games. **"Yes" = the range is entirely above zero.**
- **Known weakness.** Kalshi grew a lot between the periods, which by itself tends to narrow spreads, so this test leans toward finding nothing. There is no clean comparison group, so a result either way is weak evidence.

### Planned test 3: are heavily used combo legs mispriced?

**Idea.** Whoever sells combos is exposed on every leg. If they hedge their total exposure in the single-game markets, the sides that show up in many combos should end up overpriced at the close.

- **Sample.** Kalshi combos created Oct 20 to Dec 10, 2026, sampled by the hour as in the earlier combos test. For each NBA, NFL and NHL moneyline side, add up the combo dollars that include it, divided by that market's own single-game volume (its "combo usage").
- **Measure.** Won minus price for that side, using Kalshi's last bid-ask midpoint 5 minutes before the scheduled start.
- **Primary result.** Top third of combo usage minus bottom third, compared within five price bands and then averaged, with a 95% range from resampling games. **"Yes" = the range is entirely below zero** (heavily used sides overpriced).
- **Known weakness.** Outcomes are noisy, so only a fairly large mispricing would show up.

## Results of the planned price tests (run Dec 11, 2026)

All three came back no. None of them shows single-game prices bending toward what combo buyers want. Every result is below, including one place where the planned measure turned out to be broken and had to be fixed.

**Test 1: Kalshi vs Polymarket on the same games.** Think of two shops selling the same lottery ticket. If one shop adds a product that pulls in a crowd of longshot lovers, its ticket should get pricier than the other shop's. In the 2026 playoffs Kalshi had big combo volume and Polymarket had no combos yet, so Kalshi is the shop with the new crowd. I matched 328 NBA and NHL playoff games listed on both exchanges and compared the price of the cheap side (3 to 25¢).

| Gap: Kalshi minus Polymarket, cheap side | 2025 playoffs | 2026 playoffs | Change \[95% range\] |
| --- | --- | --- | --- |
| 15 min before end, NBA + NHL (main test) | +0.9¢ (73 games) | +0.5¢ (97 games) | −0.4¢ \[−1.5, +0.5\] |
| 15 min before end, NBA | −0.1¢ | +0.1¢ | +0.2¢ \[−1.1, +1.6\] |
| 15 min before end, NHL | +1.6¢ | +0.8¢ | −0.7¢ \[−2.3, +0.5\] |
| 60 min before start, NBA | +0.9¢ (17 games) | +0.8¢ (25 games) | −0.1¢ \[−0.7, +0.4\] |

Kalshi's cheap side costs about half a cent to a cent more than Polymarket's in both years, and that gap did not grow once Kalshi's combos took off. The main test needed the range to sit entirely above zero; it sits around zero, and it rules out a widening of more than about half a cent. Late-game cheap sides lost money in both years (won minus price −7.4¢ in 2025, −5.6¢ in 2026), so they didn't get worse either. No NHL side was under 25¢ an hour before the start, so the pregame row is NBA only. The planned fall 2026 comparison was not run: by then Polymarket had combos too, so it no longer separates the two shops.

**Test 2: Kalshi spreads.** If market makers had to cover combo risk, they might quote single games with wider gaps between the buy and sell price. The opposite happened. An hour before the start the average spread went from 1.27¢ to 1.00¢ (change −0.27¢ \[−0.33, −0.19\]); at the game's midpoint, from 2.75¢ to 1.18¢ (−1.6¢ \[−2.2, −1.1\]). As the plan warned, Kalshi's growth narrows spreads by itself, so this can't rule out a small effect hidden underneath, but there is no sign of one.

**Test 3: heavily vs lightly used combo legs.** I pulled about 1.0 million Kalshi combos from 60 randomly chosen hours between Oct 20 and Dec 10, 2026, covering 829 NBA, NFL and NHL games (1,658 team sides). Two of the 60 hours were cut short by errors from Kalshi's server.

The planned measure was broken. It said heavily used sides won 34¢ more than their price, which is far too big to be real. The cause is a leak from the result into the measure: 29% of combo legs come from combos made after the game started, and people pile onto the team that is already winning. It's like judging which horse was popular by counting bets placed after it led at the final turn. The combo dollar figure had the same problem, because a settled combo's last price drifts toward its result. So I changed the measure, before looking at any fixed result: count only combos made before the start, and divide by the whole game's trading (the same number for both teams).

| Combo usage measured as | Heavy minus light third, won minus price \[95% range\] |
| --- | --- |
| As planned: all combo dollars ÷ the side's own volume (leaks the result) | +34.0¢ \[+29.6, +42.8\] |
| Pre-start combos ÷ the side's own contracts (still leaks: losing teams' cheap contracts trade in bulk during the game) | +4.8¢ \[+2.6, +7.9\] |
| Pre-start combos ÷ the game's contracts (main) | +1.9¢ \[−0.6, +4.8\] |
| The side's share of the game's pre-start combo legs | +5.5¢ \[−1.2, +10.4\] |

"Yes" needed the range below zero (heavily used sides overpriced). No version gets there. The two clean versions sit around zero, if anything leaning the other way. Across all 1,658 sides, the price 5 minutes before the start was spot on (won minus price −0.03¢). By league, on the main measure: NBA +2.5¢ \[−3.3, +6.5\], NHL +6.0¢ \[+1.6, +13.0\], NFL +7.7¢ \[−7.0, +21.1\].

**What it adds up to.** These were three different ways combos could bend single-game prices: one exchange against the other, market makers' spreads, and hedging pressure on popular legs. None shows it. Together with Test D (big combos don't move their legs), the price channel looks closed, at least for effects of about a cent or more in the games tested.

Code: browser/price\_contamination\_tests.js. Results: data/price\_contamination\_results.json.

## What it means for the transmission story

The motive is plain: a fee-only exchange earns about three times as much fee per dollar on a cheap contract as on an even-money one, and combos are mostly cheap contracts. The question here was how a platform-wide longshot bias could spread once those products exist. There are two possible routes:

1. **Price links.** Combo buyers push money into single games, or market makers hedge their combo exposure there, and that moves single-game prices toward longshots.
2. **A shared crowd.** Longshot products attract people who like longshots, and those same people also bet single games, bringing their taste with them.

The data point to the second route, with a twist. Combos don't seem to draw in a riskier kind of person: newcomers after the launch look like everyone else. But people who start buying combos then take about 45% more longshots in single games, and most of that shift comes with the first parlay rather than before it. Meanwhile there's no sign that combos move single-game prices directly: big combos leave no footprint on their legs, and the late-game price change is mixed. A fair summary is that longshot taste travels through people, not prices. Parlay buyers grow more longshot-heavy in single games, but the MLB natural experiment suggests much of that is who chooses parlays rather than parlays changing people. The money involved is small next to the overpricing already there late in games.

## Limits

- **No causal test.** Combos launched alongside a lot of other growth (new users, new sports, marketing). Year-over-year comparisons can't separate those.
- **People and prices tests are Polymarket only.** Kalshi wallets aren't public, and Kalshi's 2025 late-game quotes were unusable because markets stayed open long after games ended with quotes stuck at 0/1.
- **Single-game longshots are small money.** Even a real crowd effect touches about 2% of single-game dollars.
- **Wallets aren't people.** One person can use several wallets, which could blur the gap between the two groups either way.

The open question is whether the shift in Test C is caused by combos or just happens at the same time. A big win, the most obvious alternative, doesn't explain it, a first bet in some other new kind of market shows no such jump, heavier parlay users shift more, and most of the extra longshots are in games unrelated to their parlays. Those make a causal story more likely. But the cleanest test, MLB getting combos mid-season, found no shift among MLB bettors as a group in their baseball bets. So much of the Test C jump is probably about who chooses parlays. Tennis and the WNBA, which also got combos mid-season, point the same way, but their 2025 markets were too small to confirm it on their own.
