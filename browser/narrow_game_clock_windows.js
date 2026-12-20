// Dec 20, 2026: does the 5-minute game-clock window drive the Section 5 result?
// Run on a https://kalshi.com tab after injecting browser/trade_level_rebuild.js (for getJSON, REG,
// listHistorical, matchGames, espnPbp, summarizeCat). Rebuilds Moshrefi-period (MO) matches and ESPN
// play-by-play, then re-pulls every trade from 2 min before the first play with <=5:00 left in
// regulation (MLB: first play of the 9th) to the final play, and bins trades into cumulative
// game-clock windows: k0 = last 1:00 (MLB: bottom of the 9th), k1 = last 2:00, k2 = last 3:00,
// k3 = last 5:00 (MLB: whole 9th). Overtime/extra innings excluded. Slopes: summarizeCat(G, k, 'n').
window.NW = { games: {}, st: { done: 0, trades: 0, fail: 0 } };
window.pullNarrow = async function (t) {
  const m = RB.mk[t], e = m.e, p = RB.pbp[e], lg = m.lg, won = m.res == 'yes' ? 1 : 0; if (!Array.isArray(p) || !p.length) return;
  const REGn = REG[lg]; const first = lg == 'MLB' ? p.find(x => x[1] == 9) : p.find(x => x[1] == REGn && x[2] != null && (lg == 'NHL' ? 1200 - x[2] : x[2]) <= 300);
  if (!first) return; const fin = p[p.length - 1][0]; const a = Math.floor(first[0] - 120), b = Math.floor(Math.min(fin, m.close) + 1);
  const g = NW.games[e] || (NW.games[e] = { e, lg, bins: new Float32Array(4 * 400) });
  let cur = '', tr = []; do { const r = await getJSON(`${KB}/historical/trades?ticker=${t}&min_ts=${a}&max_ts=${b}&limit=1000${cur ? '&cursor=' + cur : ''}`); if (!r || !r.trades) { NW.st.fail++; break; } for (const x of r.trades) tr.push([Date.parse(x.created_time) / 1000, +x.yes_price_dollars, +x.count_fp]); cur = r.cursor; } while (cur);
  tr.sort((x, y) => x[0] - y[0]); let pi = -1; NW.st.trades += tr.length;
  for (const [ts, pr, cnt] of tr) { const c = Math.round(pr * 100); if (c <= 0 || c >= 100 || ts > fin) continue; while (pi + 1 < p.length && p[pi + 1][0] <= ts) pi++; if (pi < 0) continue; const x = p[pi]; const ks = [];
    if (lg == 'MLB') { if (x[1] != 9) continue; ks.push(3); if (x[2] == 1) ks.push(0); }
    else { if (x[1] != REGn || x[2] == null) continue; const rem = lg == 'NHL' ? 1200 - x[2] : x[2]; if (rem > 300) continue; ks.push(3); if (rem <= 180) ks.push(2); if (rem <= 120) ks.push(1); if (rem <= 60) ks.push(0); }
    for (const k of ks) { const o = (k * 100 + c) * 4; g.bins[o] += 1; g.bins[o + 1] += won; g.bins[o + 2] += cnt; g.bins[o + 3] += cnt * won; } }
};
// Results (MO, 1,483 games strictly matched, 3.99M trades re-pulled, 0 failures). slope [95% range]; gap [95% range]
// NBA last 1:00 0.73 [0.49, 1.26] gap +10.0 [-3.2, 23.2] (385 games) | last 2:00 0.81 [0.57, 1.30] | last 3:00 0.83 [0.58, 1.25] | last 5:00 0.87 [0.62, 1.20]
// NHL last 1:00 1.34 [1.00, 2.62] gap -1.2 [-4.8, 2.3] (388 games) | last 2:00 1.24 [1.01, 1.55] gap -2.2 | last 3:00 1.24 [1.02, 1.59] gap -3.1 | last 5:00 1.13 [0.95, 1.51]
// MLB bottom of 9th 0.87 [0.68, 1.15] gap +3.0 [-3.3, 11.1] (349 games) | whole 9th 1.02 [0.85, 1.26]
// CBB (men's college basketball, Nov 3 - Dec 10 2026; live /markets/trades, paced): last 1:00 1.13 [0.98, 1.33] gap -2.5 [-5.2, -0.2] (1,259 games) | last 2:00 1.14 [0.97, 1.33] | last 3:00 1.16 [1.00, 1.35] | last 5:00 1.15 [1.00, 1.36] gap -2.8 [-4.9, -0.7]
