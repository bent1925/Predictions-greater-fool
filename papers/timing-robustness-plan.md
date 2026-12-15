# Robustness checks for the late-game timing note (written Dec 14, 2026, before running them)

Each check lists what result would count against the note's claim ("the close-time late-game
distortion comes mostly from which observations a backward-counted window keeps").

1. **Simulation.** Simulate games whose prices are exactly right by construction (score follows a
   random walk; price = true win probability given score and time left). Wall-clock time per
   game-minute rises in close late games (fouls, timeouts), and tied games go to overtime.
   Apply (a) "last 10 wall-clock minutes before the end" and (b) "3:00 left on the game clock".
   Against the claim: (a) shows no meaningful gap (|gap| < 2 points for 3-20c) with realistic settings.
   Also report which ingredient (overtime vs. slower close finishes) drives it.
2. **Outcome-independent placebo.** On the real data, replace each game's end time with
   start + the duration of a randomly chosen other game in the same league (repeat 200 times).
   Count back 10 minutes from that fake end. Against the claim: the cheap-side gap in that
   window is as negative as in the real-end window (about -8).
3. **Trade-level replication.** Pull every Kalshi trade (historical trades endpoint) for the
   Mar 1 - May 15, 2026 NBA/NHL/MLB markets from the start of the final period to close.
   Recompute Tables 1, 2 and Section 5 with executions (trade-count and contract weights).
   Against the claim: on trades, the live final-stretch gap is clearly negative (95% range
   below -3 points pooled) or the Section 5 winner/loser retention gap disappears.
4. **More games.** Repeat the live-clock comparison (Section 2 bins and Section 5 retention) on
   the full 2025-26 NBA and NHL regular seasons and the 2026 MLB season (Kalshi candles + ESPN).
   Against the claim: the pooled live final-stretch gap's 95% range is entirely below -2 points.

Substitution, noted before running: a "mirror test" (favorites look underpriced) was proposed in
chat, but in two-outcome games the favorite's price is the complement of the longshot's, so it is
not independent evidence. It is replaced by a price-band profile: the selection story predicts
the close-window distortion is largest for cheap sides and near zero for 40-60c sides.
5. **Price-band profile** (her window vs. live final stretch): 1-3, 3-10, 10-20, 20-40, 40-60c.
