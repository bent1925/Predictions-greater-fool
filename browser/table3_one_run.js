// Dec 20, 2026: Table 3 of the LaTeX paper (which final-stretch long shots the epTTE window keeps), computed on the
// same 1,511 pro + 1,676 college games as the one-run main results (browser/main_results_one_run.js).
// Per-team final-stretch data come from the trade-level build (browser/trade_level_rebuild.js, IndexedDB 'trbuild');
// 29 boundary games (Feb 28 NBA/NHL games closing after midnight UTC, MLB May 15) were stored there under the
// extra-games label but cover the needed time span. Run on the kalshi.com tab after both scripts:
//   const all = await idbAll(), byE = {}; for (const g of all) byE[g.e] = g;
//   for (const lg of ['NBA','NHL','MLB','CBB']) retention(Object.values(M3.games).filter(g => g.lg == lg).map(g => byE[g.e]));
// Results (winners kept, losers kept, gap all, gap kept, difference [95% range, 2,000 game resamples, seed 11]):
// NBA  9%  19%  +5.3  -2.7   -8.0 [-15.0, +0.2]   (237 teams, 34 won; window keeps 42, 3 won)
// NHL  0%   9%  +2.0  -8.5  -10.4 [-14.5, -7.0]   (265 teams, 28 won; keeps 21, 0 won)
// MLB 13%  65%  +2.1  -5.7   -7.8 [-10.5, -5.2]   (436 teams, 45 won; keeps 260, 6 won)
// CBB 22%  52%  +3.8  -3.3   -7.0 [-8.9, -5.0]    (961 teams, 123 won; keeps 465, 27 won)
// Median minutes from final play to market close, long shot won vs lost: NBA 9.5/10.4, NHL 26.0/27.4, MLB 7.9/7.4, CBB 1.3/1.4.
// epTTE long-shot gap of all trades in the window (one run): NBA -7.5, NHL -9.0, MLB -7.8, CBB -6.2.
