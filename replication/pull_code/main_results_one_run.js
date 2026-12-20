// Dec 20, 2026: "main results" table computed in ONE pull, so every column comes from the same trades.
// Run on a https://kalshi.com tab after injecting browser/trade_level_rebuild.js and rebuilding RB.mk / RB.match /
// RB.pbp for MO (listHistorical x3, ESPN scoreboards Mar 1 - May 16 2026, matchGames, espnPbp) and CB (listCollege,
// ESPN men's college scoreboards Nov 2 - Dec 11 2026 with groups=50, matchGames, espnPbp).
// For each market: every trade from min(2 min before the first play with <=5:00 left in regulation [MLB: first play
// of the 9th], 10 min before market close) to market close. Cumulative bins:
//   k4 = last 10 min before market close (Moshrefi's clock; any game state, incl. after the final play)
//   k3 = last 5:00 of regulation on the game clock (MLB: whole 9th inning), before the final play
//   k0 = last 1:00 of regulation (MLB: bottom of the 9th)
// Overtime / extra innings excluded from k3/k0. Slopes: summarizeCat(G, k, 'n', 200, 1) (trade-count weights,
// 200 game bootstraps). Live college endpoint (/markets/trades) paced ~260 ms between requests (rate limit).
window.M3 = { games: {}, st: { mo: 0, cb: 0, trades: 0, fail: 0, skip: 0 } };
window.pullMain = async function (t) {
  const m = RB.mk[t], e = m.e, p = RB.pbp[e], lg = m.lg, won = m.res == 'yes' ? 1 : 0; if (!Array.isArray(p) || !p.length) { M3.st.skip++; return; }
  const REGn = REG[lg]; const first = lg == 'MLB' ? p.find(x => x[1] == 9) : p.find(x => x[1] == REGn && x[2] != null && (lg == 'NHL' ? 1200 - x[2] : x[2]) <= 300);
  const fin = p[p.length - 1][0], close = m.close; const lo = Math.min(first ? first[0] - 120 : Infinity, close - 600); const a = Math.floor(lo), b = Math.floor(close + 1);
  const g = M3.games[e] || (M3.games[e] = { e, lg, set: m.set, bins: new Float32Array(5 * 400) });
  const ep = m.set == 'CB' ? KB + '/markets/trades' : KB + '/historical/trades';
  let cur = '', tr = []; do { const r = await getJSON(`${ep}?ticker=${t}&min_ts=${a}&max_ts=${b}&limit=1000${cur ? '&cursor=' + cur : ''}`); if (!r || !r.trades) { M3.st.fail++; break; } for (const x of r.trades) tr.push([Date.parse(x.created_time) / 1000, +x.yes_price_dollars, +x.count_fp]); cur = r.cursor; } while (cur);
  tr.sort((x, y) => x[0] - y[0]); let pi = -1; M3.st.trades += tr.length;
  for (const [ts, pr, cnt] of tr) { const c = Math.round(pr * 100); if (c <= 0 || c >= 100 || ts > close) continue; const ks = []; if (ts >= close - 600) ks.push(4);
    while (pi + 1 < p.length && p[pi + 1][0] <= ts) pi++;
    if (ts <= fin && pi >= 0) { const x = p[pi];
      if (lg == 'MLB') { if (x[1] == 9) { ks.push(3); if (x[2] == 1) ks.push(0); } }
      else if (x[1] == REGn && x[2] != null) { const rem = lg == 'NHL' ? 1200 - x[2] : x[2]; if (rem <= 300) { ks.push(3); if (rem <= 60) ks.push(0); } } }
    for (const k of ks) { const o = (k * 100 + c) * 4; g.bins[o] += 1; g.bins[o + 1] += won; g.bins[o + 2] += cnt; g.bins[o + 3] += cnt * won; } }
};
// Results (Dec 20, 2026). 1,511 pro games (NBA 409, NHL 442, MLB 660; strict matches + 34 games matched within
// +/-12 h on both team codes, unique candidate) and 1,676 CBB games. 0 failed markets after re-pulls.
// slope [95% range] (games with trades in window)
// NBA  Moshrefi 1.61 [1.22, 3.03] (198) | last 5:00 0.88 [0.65, 1.19] (407) | last 1:00 0.75 [0.48, 1.27] (398)
// NHL  Moshrefi 5.33 [2.58, 12.79] (66) | last 5:00 1.15 [0.96, 1.53] (442) | last 1:00 1.53 [1.03, 3.88] (394)
// MLB  Moshrefi 2.00 [1.55, 3.15] (630) | 9th 0.99 [0.80, 1.17] (659)      | bottom 9th 0.85 [0.65, 1.12] (361)
// CBB  Moshrefi 1.64 [1.41, 1.95] (1435)| last 5:00 1.15 [0.99, 1.34] (1541)| last 1:00 1.13 [0.98, 1.33] (1259)
// Without the 34 loosely matched games: NBA 1.72, NHL 4.33, MLB 2.13 (Moshrefi's clock); scoreboard columns nearly unchanged.
