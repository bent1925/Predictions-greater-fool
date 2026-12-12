# Can late-game longshot overpricing be traded after fees? (Dec 11, 2026)

**Short answer: no.** The after-fee profit, and most of the late-game overpricing itself, appears only when trades are timed from the game's actual end, which is known only afterwards. On the real game clock (ESPN play-by-play), cheap sides win about as often as their price says.

**Strategy.** When one team is priced 3 to 20 cents late in a game, buy the other team (the favorite) at the ask and pay the taker fee (Kalshi 0.07 x P x (1 - P); Polymarket sports 0.05 x P x (1 - P), plus an assumed half-cent spread because Polymarket data has trades only).

**Timed from the actual end (hindsight).** Using our saved late-game data, buying the favorite 15 or 5 minutes before the end makes about +2 to +7 cents per contract after fees (3 to 8% per dollar) on both exchanges, in the NBA, NHL and college basketball. See `late_fade_profit.py` and `data/late_fade_profit_end_timed.json`.

**Why that is misleading.** "5 minutes before the end" quietly uses the future. If the trailing team ties the game, the game runs longer (overtime) and the end moves later. So picking the moment exactly 5 minutes before the real end selects games where the comeback did not happen. It's like judging a bet on a horse race by looking at the horses 100 yards before the finish line, after learning when each race finished.

**Timed with a clock you can know live.** Kalshi minute quotes for 1,056 NBA and NHL games (728 regular-season games Oct 20 to Dec 10, 2026, plus 328 playoff games from 2025 and 2026). Trade time = start + median game length - X minutes. Cents per contract after spread and fee, [95% range]:

| | Hindsight: actual end - 15 min | Live: start + typical length - 15 min | Hindsight: end - 5 | Live: typical - 5 |
|---|---|---|---|---|
| NBA, regular season | +4.5 [-0.1, +8.5] | +4.1 [-0.8, +7.8] | -3.1 [-13.5, +6.2] | -0.5 [-9.9, +6.9] |
| NHL, regular season | +1.0 [-3.4, +5.5] | -3.1 [-7.5, +1.4] | +5.0 [+2.8, +6.5] | -0.8 [-7.7, +5.6] |
| NBA, playoffs | -0.5 [-7.0, +5.1] | -5.3 [-17.4, +3.5] | +4.8 [+2.0, +6.7] | -16.0 [-29.9, -3.9] |
| NHL, playoffs | +6.9 [+3.6, +10.2] | -2.5 [-12.3, +5.5] | +7.3 [+6.3, +8.3] | -1.8 [-11.8, +6.5] |

The hindsight columns are mostly positive; the live columns are near zero or negative, and none is clearly positive. The NBA regular season at 15 minutes (+4.1) is the only hint, and its range includes zero.

**What this means.** Some of the "late longshots are overpriced" result in the earlier docs is likely this hindsight effect, especially in the NHL where ties go to overtime. The earlier Kalshi NBA calibration (timed from tip-off, not from the end) does not have this problem.

## Real game-clock test (ESPN play-by-play)

ESPN's play-by-play records the time of day of every play, so each Kalshi quote can be lined up with the actual game clock. 672 Kalshi NBA and NHL regular-season games (Oct 20 to Dec 10, 2026) matched to ESPN. Cheap side = 3 to 20 cents. "Won minus price" in cents (negative = overpriced), [95% range]:

| Moment | Games | Avg price | Won | Won minus price | Fade after fees |
|---|---|---|---|---|---|
| NBA, 6 min left (game clock) | 92 | 10.3c | 9.8% | -0.5 [-6.6, +5.4] | -0.6 [-6.7, +5.4] |
| NBA, 3 min left | 65 | 9.6c | 9.2% | -0.3 [-6.3, +6.1] | -0.8 [-6.8, +5.8] |
| NBA, 1 min left | 60 | 9.3c | 6.7% | -2.6 [-7.9, +3.5] | +1.5 [-4.7, +6.7] |
| NBA, 5 min before actual end (hindsight) | 60 | 9.9c | 1.7% | **-8.2 [-10.6, -3.6]** | +7.0 [+2.5, +9.3] |
| NHL, 10 min left (game clock) | 161 | 10.9c | 9.3% | -1.6 [-5.6, +3.2] | +0.4 [-4.3, +4.5] |
| NHL, 5 min left | 145 | 11.9c | 12.4% | +0.6 [-5.4, +5.5] | -1.8 [-6.7, +4.2] |
| NHL, 2 min left | 131 | 9.1c | 6.9% | -2.2 [-5.8, +2.3] | +1.0 [-3.6, +4.6] |
| NHL, 5 min before actual end (hindsight) | 111 | 9.3c | 0.9% | **-8.4 [-9.8, -6.4]** | +7.1 [+5.0, +8.5] |

**Result.** On the real game clock, cheap sides win about as often as their price says, and fading them doesn't pay after fees. Timed from the actual end, the same games show cheap sides almost never winning (1 to 2% against a ~10c price). The late-game "overpricing" is mostly a timing artifact: picking moments relative to the real end leaves out the comebacks, because a comeback (or overtime, 20% of NHL games here) pushes the end later.

**Relation to Moshrefi (arXiv 2607.14430).** That paper measures time as market close minus trade time, and Kalshi closes game markets when the game ends, so its late-game buckets are timed from the actual end. Its strongest late distortion is in the NHL, which is where overtime is most common. Our results suggest much of that distortion is the same artifact.

**Limits.** The game-clock ranges are wide (about +/-5c), so a small real overpricing of 1-2c can't be ruled out. Kalshi quotes are minute candles, so a moment's price can be up to a minute stale. Regular season only.

Code: `late_fade_profit.py`, `browser/price_contamination_tests.js` (rsPull, rsAnalyze). Data: `data/late_fade_profit.json`.
