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

**Change to the plan, made before pulling any prices (Dec 11, 2026).** Kalshi's NBA and NHL game markets (KXNBAGAME, KXNHLGAME) only start in mid-April 2025, at the playoffs, so the planned P0 (Jan to Apr 2025 regular season) doesn't exist. The primary comparison becomes the **playoffs**: P0 = Apr 15 to Jun 9, 2025 (no combos anywhere) vs P1 = Apr 15 to Jun 9, 2026 (Kalshi combos, roughly 20% of its contracts; Polymarket none for these sports). Everything else (times, cheap side, prices, measure, "yes" threshold) is unchanged. The regular-season comparison of Jan 5 to Apr 12, 2026 against Oct 21 to Dec 10, 2026 stays as a secondary result. Test 2 uses the same playoff periods.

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

