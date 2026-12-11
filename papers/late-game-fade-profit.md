# Can late-game longshot overpricing be traded after fees? (Dec 11, 2026)

**Short answer: not with timing a trader can know live.** The after-fee profit shows up only when trades are timed from the game's actual end, which is known only afterwards. Timed from the start plus a typical game length, the edge disappears.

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

**What a proper test needs.** The real game clock (time remaining and score) at each moment, not wall-clock time. A trading bot that logs the game state with its quotes would have exactly that.

Code: `late_fade_profit.py`, `browser/price_contamination_tests.js` (rsPull, rsAnalyze). Data: `data/late_fade_profit.json`.
