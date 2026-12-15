// Is late-game miscalibration in Kalshi sports markets a timing artifact?
// Replicates Moshrefi (arXiv 2607.14430), which buckets trades by time-to-expiry (market close
// minus trade time; Kalshi closes game markets when the game ends), then re-buckets the same
// trades by the real game state from ESPN play-by-play (each play has a wallclock).
// Run on a https://kalshi.com tab in the built-in browser (fetch to api.elections.kalshi.com and
// site.api.espn.com works from there).
//
// "Trades" are 1-minute candles with volume > 0: price = the minute's last trade, weight = contracts.

const KB = 'https://api.elections.kalshi.com/trade-api/v2';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function getJSON(u) { for (let t = 0; t < 5; t++) { try { const r = await fetch(u); if (r.ok) return await r.json(); } catch (e) {} await sleep(2000); } return null; }
const ESPN = { NBA: 'basketball/nba', NHL: 'hockey/nhl', MLB: 'baseball/mlb' };
const toSec = s => { if (!s) return null; const p = String(s).split(':'); return p.length == 2 ? (+p[0]) * 60 + (+p[1]) : +p[0]; };

// ---- 1. Kalshi markets Mar 1 - May 15 2026 (her sample period), historical endpoints ----
window.MO = { mk: {}, c: {}, st: {} };
async function moPull() {
  const lo = Date.parse('2026-03-01T00:00:00Z') / 1000, hi = Date.parse('2026-05-16T12:00:00Z') / 1000;
  for (const s of ['KXNBAGAME', 'KXNHLGAME', 'KXMLBGAME']) { let cur = '', stop = false;
    while (!stop) { const r = await getJSON(`${KB}/historical/markets?series_ticker=${s}&limit=1000${cur ? '&cursor=' + cur : ''}`); if (!r || !r.markets) break;
      for (const m of r.markets) { const c = Date.parse(m.close_time) / 1000; if (c < lo) { stop = true; continue; } if (c >= hi) continue;
        MO.mk[m.ticker] = { e: m.event_ticker, close: c, exp: Date.parse(m.expected_expiration_time) / 1000, res: m.result, v: +m.volume_fp || 0 }; }
      cur = r.cursor; if (!cur) break; } }
  const list = Object.keys(MO.mk); let i = 0;
  const w = async () => { while (i < list.length) { const t = list[i++], m = MO.mk[t];
    const r = await getJSON(`${KB}/historical/markets/${t}/candlesticks?start_ts=${m.exp - 4 * 3600}&end_ts=${m.close + 60}&period_interval=1`);
    MO.c[t] = r && r.candlesticks ? r.candlesticks.map(k => [k.end_period_ts, +k.volume > 0 && k.price && k.price.close != null ? +k.price.close : null, +k.volume || 0]) : 'fail'; } };
  await Promise.all([w(), w(), w(), w(), w()]);
}

// ---- 2. ESPN play-by-play, matched by league + start (Kalshi expected_expiration_time - 3h, +/-20 min) + team code ----
window.ME = { sb: {}, pbp: {}, match: {} };
async function mePull() {
  const days = []; for (let d = Date.UTC(2026, 1, 28); d <= Date.UTC(2026, 4, 16); d += 86400000) days.push(new Date(d).toISOString().slice(0, 10).replace(/-/g, ''));
  const jobs = []; for (const lg of ['NBA', 'NHL', 'MLB']) for (const d of days) jobs.push([lg, d]); let i = 0;
  const w1 = async () => { while (i < jobs.length) { const [lg, d] = jobs[i++]; const s = await getJSON(`https://site.api.espn.com/apis/site/v2/sports/${ESPN[lg]}/scoreboard?dates=${d}`);
    for (const ev of (s && s.events) || []) { const c = ev.competitions[0]; ME.sb[ev.id] = { lg, date: Date.parse(ev.date) / 1000, teams: c.competitors.map(x => x.homeAway + ':' + x.team.abbreviation) }; } } };
  await Promise.all([w1(), w1(), w1(), w1()]);
  const evs = {}; for (const m of Object.values(MO.mk)) evs[m.e] = m; const sbl = Object.entries(ME.sb);
  for (const [e, m] of Object.entries(evs)) { const lg = e.slice(2, 5), codes = e.split('-')[1].replace(/^\d\d[A-Z]{3}\d\d(\d{4})?/, ''), start = m.exp - 3 * 3600;
    let c = sbl.filter(([id, s]) => s.lg == lg && Math.abs(s.date - start) <= 1200 && s.teams.some(t => codes.includes(t.split(':')[1].slice(0, 2))));
    if (c.length > 1) c = c.filter(([id, s]) => s.teams.every(t => codes.includes(t.split(':')[1].slice(0, 2))));
    if (c.length == 1) ME.match[e] = c[0][0]; }
  const ids = Object.entries(ME.match); let j = 0;
  const w = async () => { while (j < ids.length) { const [e, id] = ids[j++], lg = e.slice(2, 5);
    const d = await getJSON(`https://site.api.espn.com/apis/site/v2/sports/${ESPN[lg]}/summary?event=${id}`); if (!d || !d.plays) { ME.pbp[e] = 'fail'; continue; }
    ME.pbp[e] = lg == 'MLB'
      ? d.plays.filter(x => x.wallclock && x.period && x.period.number >= 7).map(x => [Date.parse(x.wallclock) / 1000, x.period.number, x.period.type == 'Top' ? 0 : x.period.type == 'Bottom' ? 1 : 2, x.outs])
      : d.plays.filter(x => x.wallclock && x.period && x.period.number >= (lg == 'NBA' ? 4 : 3)).map(x => [Date.parse(x.wallclock) / 1000, x.period.number, toSec(x.clock && x.clock.displayValue)]); } };
  await Promise.all([w(), w(), w(), w()]);
}

// ---- 3. Game state at a time T (last play at or before T) ----
// NBA clock counts down within a quarter; NHL clock counts up (0 -> 1200); college basketball counts down per half.
// 'final stretch' = last 5 min of regulation (NBA 4th, NHL 3rd, CBB 2nd half) or the 9th inning (MLB).
function gameState(lg, p, T) {
  if (!Array.isArray(p) || !p.length) return null; if (T > p[p.length - 1][0]) return 'after final play';
  let last = null; for (const x of p) { if (x[0] > T) break; last = x; } if (!last) return 'earlier';
  const regEnd = { NBA: 4, NHL: 3, MLB: 9, CBB: 2 }[lg]; if (last[1] > regEnd) return 'overtime';
  if (lg == 'MLB') return last[1] == 9 ? 'final stretch' : 'rest of final period';
  if (last[2] == null) return 'unknown clock';   // never treat a missing clock as 0:00 (no such plays in the Dec 2026 run)
  const rem = lg == 'NHL' ? 1200 - last[2] : last[2];
  return rem <= 300 ? 'final stretch' : 'rest of final period';
}
function tradeRows(MK, C, PBP, lgOf) { // [game, league, price, contracts, won, minutesToClose, gameState]
  const rows = [];
  for (const [t, m] of Object.entries(MK)) { const c = C[t]; if (!Array.isArray(c) || (m.res != 'yes' && m.res != 'no')) continue;
    const lg = lgOf(t), p = PBP[m.e], won = m.res == 'yes' ? 1 : 0;
    for (const k of c) { if (k[1] == null || !k[2]) continue; const pr = k[1]; if (pr <= 0.005 || pr >= 0.995) continue;
      const tte = (m.close - k[0]) / 60; if (tte < 0) continue;
      rows.push([m.e, lg, pr, k[2], won, tte, Array.isArray(p) ? gameState(lg, p, k[0]) : 'no pbp']); } }
  return rows;
}
// Platt slope: contract-weighted logistic regression of outcome on logit(price). 1 = calibrated; >1 = step-like (cheap overpriced, dear underpriced).
function platt(R) { const X = R.map(r => Math.log(r[2] / (1 - r[2]))); let a = 0, b = 1;
  for (let it = 0; it < 25; it++) { let g0 = 0, g1 = 0, h00 = 0, h01 = 0, h11 = 0;
    for (let i = 0; i < R.length; i++) { const w = R[i][3], x = X[i], y = R[i][4], p = 1 / (1 + Math.exp(-(a + b * x))), s = p * (1 - p) * w;
      g0 += w * (y - p); g1 += w * (y - p) * x; h00 += s; h01 += s * x; h11 += s * x * x; }
    const det = h00 * h11 - h01 * h01; if (!det) break; a += (h11 * g0 - h01 * g1) / det; b += (-h01 * g0 + h00 * g1) / det; }
  return b; }
function cheapGap(R) { let v = 0, s = 0; for (const r of R) { if (r[2] < 0.03 || r[2] > 0.2) continue; v += r[3]; s += r[3] * (r[4] - r[2]); } return v ? 100 * s / v : null; }
function summarize(R, nb = 200) { // with game-bootstrap 95% ranges
  const byG = {}; for (const r of R) (byG[r[0]] = byG[r[0]] || []).push(r); const G = Object.values(byG);
  let s = 3; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const cg = [], sl = []; for (let i = 0; i < nb; i++) { const rr = []; for (let j = 0; j < G.length; j++) rr.push(...G[Math.floor(rnd() * G.length)]); cg.push(cheapGap(rr)); sl.push(platt(rr)); }
  cg.sort((a, b) => a - b); sl.sort((a, b) => a - b); const q = (a, f) => a[Math.floor(f * (a.length - 1))];
  return { games: G.length, trades: R.length, cheapGap: cheapGap(R), cheapCi: [q(cg, .025), q(cg, .975)], slope: platt(R), slopeCi: [q(sl, .025), q(sl, .975)] };
}
// usage: const R = tradeRows(MO.mk, MO.c, ME.pbp, t => t.slice(2, 5));
//   summarize(R.filter(r => r[1] == 'NHL' && r[5] < 10))            // her timing: last 10 min before close
//   summarize(R.filter(r => r[1] == 'NHL' && r[6] == 'final stretch')) // real game clock
// College basketball (Nov 3 - Dec 10 2026, live endpoints /markets?series_ticker=KXNCAAMBGAME&status=settled
// and /series/KXNCAAMBGAME/markets/{t}/candlesticks with *_dollars / volume_fp fields; ESPN
// mens-college-basketball scoreboard groups=50; matched by start window and team names) uses the same functions with lg 'CBB'.

// ---- 4. Paired checkpoint test (added Dec 14, 2026 after review) ----
// Fix the observations first, at a moment a trader can see live, then apply the hindsight windows
// to those same observations. If late-window miscalibration comes from which observations a
// backwards-looking window keeps, the window should keep eventual losers and drop eventual winners.
// Note on matching: the original run accepted an ESPN game when one team code matched; an audit found
// 2 wrong MLB matches of 1,468 (codes DETBOS and AZNYM); the rest of the one-code matches were
// alias differences (WAS/WSH, AZ/ARI, CWS/CHW).
const mulberry32 = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function buildGames(sets) { // sets: [[MK, C, PBP, lgOf], ...]
  const G = {};
  for (const [MK, C, PBP, lgOf] of sets) for (const [t, m] of Object.entries(MK)) {
    const p = PBP[m.e]; if (!Array.isArray(p) || !p.length || (m.res != 'yes' && m.res != 'no') || !Array.isArray(C[t])) continue;
    const g = G[m.e] = G[m.e] || { e: m.e, lg: lgOf(t), close: m.close, p, ms: [] }; g.ms.push({ t, res: m.res, c: C[t] }); }
  return Object.values(G);
}
function checkpointTime(g, which) { // early: 3:00 left in regulation / top of 9th; late: 1:00 left / bottom of 9th
  const p = g.p, lg = g.lg; let pl = null;
  if (lg == 'MLB') pl = which == 'early' ? p.find(x => x[1] == 9) : p.find(x => x[1] == 9 && x[2] == 1);
  else { const per = { NBA: 4, NHL: 3, CBB: 2 }[lg], X = which == 'early' ? 180 : 60;
    pl = p.find(x => x[1] == per && x[2] != null && (lg == 'NHL' ? 1200 - x[2] : x[2]) <= X); }
  return pl ? pl[0] : null;
}
function priceAt(c, T) { let v = null; for (const k of c) { if (k[0] > T) break; if (k[1] != null && k[2] > 0 && k[0] >= T - 300) v = k[1]; } return v; }
function checkpointCohort(GG, which) { // one 3-20c observation per game
  const rows = [], regEnd = { NBA: 4, NHL: 3, CBB: 2, MLB: 9 };
  for (const g of GG) { const T = checkpointTime(g, which); if (!T) continue; const fin = g.p[g.p.length - 1][0]; if (T > fin) continue;
    for (const m of g.ms) { const pr = priceAt(m.c, T); if (pr == null || pr < 0.03 || pr > 0.2) continue;
      rows.push({ e: g.e, lg: g.lg, pr, won: m.res == 'yes' ? 1 : 0, toFinal: (fin - T) / 60, toClose: (g.close - T) / 60, ot: g.p.some(x => x[1] > regEnd[g.lg]) ? 1 : 0 }); break; } }
  return rows;
}
function pairedWindow(R, keep, seed) {
  const gap = S => S.length ? 100 * S.reduce((s, r) => s + r.won - r.pr, 0) / S.length : null, F = R.filter(keep), rnd = mulberry32(seed), d = [];
  for (let i = 0; i < 2000; i++) { const B = R.map(() => R[Math.floor(rnd() * R.length)]); const b = gap(B.filter(keep)); if (b != null) d.push(b - gap(B)); }
  d.sort((x, y) => x - y); const W = R.filter(r => r.won), L = R.filter(r => !r.won);
  return { n: F.length, wins: F.filter(r => r.won).length, gap: gap(F), diffVsAll: F.length ? gap(F) - gap(R) : null,
    diffCi: d.length > 100 ? [d[50], d[1949]] : null, keepWinners: W.filter(keep).length / Math.max(1, W.length), keepLosers: L.filter(keep).length / Math.max(1, L.length) };
}
// usage: const GG = buildGames([[MO.mk, MO.c, ME.pbp, t => t.slice(2, 5)], [CB.mk, CB.c, CB.pbp, t => 'CBB']]);
//   const R = checkpointCohort(GG, 'early').filter(r => r.lg == 'NHL');
//   pairedWindow(R, r => r.toFinal <= 10, 7); pairedWindow(R, r => r.toClose <= 10, 7);

// ---- 5. Inside the exchange-close window (added Dec 14, 2026) ----
// For each side with any 3-20c trade in the final stretch (last 5 min of regulation; MLB 9th inning):
// its contract-weighted mean final-stretch price, whether it won, the close lag (close - final play),
// and whether any of those cheap final-stretch trades fall in the last 10 min before close.
function inFinalStretch(g, T) {
  const p = g.p, lg = g.lg; if (T > p[p.length - 1][0]) return false; let last = null; for (const x of p) { if (x[0] > T) break; last = x; }
  if (!last) return false; const regEnd = { NBA: 4, NHL: 3, CBB: 2, MLB: 9 }[lg]; if (last[1] > regEnd) return false;
  if (lg == 'MLB') return last[1] == 9; if (last[2] == null) return false; const rem = lg == 'NHL' ? 1200 - last[2] : last[2]; return rem <= 300;
}
function closeWindowRetention(GG, lg) {
  const rows = [];
  for (const g of GG.filter(x => x.lg == lg)) { const fin = g.p[g.p.length - 1][0];
    for (const m of g.ms) { let vF = 0, sF = 0, vH = 0;
      for (const k of m.c) { if (k[1] == null || !k[2] || k[1] < 0.03 || k[1] > 0.2) continue; if (!inFinalStretch(g, k[0] - 30)) continue;
        vF += k[2]; sF += k[2] * k[1]; if (g.close - k[0] < 600) vH += k[2]; }
      if (vF > 0) rows.push({ e: g.e, won: m.res == 'yes' ? 1 : 0, price: sF / vF, kept: vH > 0, lag: (g.close - fin) / 60 }); } }
  return rows; // gaps: 100 * mean(won - price) over all rows vs rows.filter(r => r.kept); paired bootstrap over rows
}

// ---------------------------------------------------------------------------
// Robustness check: trade-level replication (Dec 15 2026).
// Pulls every Kalshi execution from 5 min before the final period (MLB: 7th
// inning start) to min(close, final play + 2 min) via /historical/trades, then
// bins by 1c price into three windows: her (close - trade < 10 min), fs (live
// final stretch on the ESPN game clock), rest (earlier live play).
// Needs GG (built games, see buildGames above) and TR = {d:{}, pages:0, err:0}.
// ---------------------------------------------------------------------------
async function trPull(){const B='https://api.elections.kalshi.com/trade-api/v2';const get=async u=>{for(let t=0;t<5;t++){try{const r=await fetch(u);if(r.ok)return await r.json();if(r.status==429)await new Promise(z=>setTimeout(z,3000))}catch(e){}await new Promise(z=>setTimeout(z,1500))}return null};
 const jobs=[];for(const g of GG){if(g.lg=='CBB')continue;const fin=g.p[g.p.length-1][0];const a=Math.floor(g.p[0][0]-300),b=Math.floor(Math.min(g.close,fin+120));for(const m of g.ms)jobs.push([m.t,a,b])}
 TR.total=jobs.length;let i=0;
 const w=async()=>{while(i<jobs.length){const [t,a,b]=jobs[i++];const out=[];let cur='';do{const r=await get(`${B}/historical/trades?ticker=${t}&min_ts=${a}&max_ts=${b}&limit=1000${cur?'&cursor='+cur:''}`);if(!r||!r.trades){TR.err++;break}TR.pages++;for(const x of r.trades)out.push(Date.parse(x.created_time)/1000,+x.yes_price_dollars,+x.count_fp);cur=r.cursor}while(cur);
  TR.d[t]=new Float64Array(out)}};
 await Promise.all([w(),w(),w(),w()]);TR.done=true}

// Per-game 1c bins (n = trades, nw = winning trades, c = contracts, cw = winning
// contracts) for each window, plus per-side records for close-window retention.
// Slopes/gaps are then computed with the same platt() logistic fit and
// 300-draw game bootstrap (mulberry32) used in Sections 2 and 5.
function trAgg(){const A={};
 const mk=()=>({n:new Float64Array(100),nw:new Float64Array(100),c:new Float64Array(100),cw:new Float64Array(100)});
 for(const g of GG){if(g.lg=='CBB')continue;const re={NBA:4,NHL:3,MLB:9}[g.lg];const p=g.p;const a=A[g.e]={lg:g.lg,her:mk(),fs:mk(),rest:mk(),sides:[]};
  for(const m of g.ms){const d=TR.d[m.t];if(!d)continue;const won=m.res=='yes'?1:0;const idx=[];for(let i=0;i<d.length;i+=3)idx.push(i);idx.sort((x,y)=>d[x]-d[y]);
   let pi=0,last=null;let sp=0,sc=0,kept=false;
   for(const i of idx){const ts=d[i],pr=d[i+1],cnt=d[i+2];const c=Math.round(pr*100);if(c<=0||c>=100)continue;
    while(pi<p.length&&p[pi][0]<=ts){last=p[pi];pi++}
    let st;if(ts>g.fin)st='after';else if(!last)st='earlier';else if(last[1]>re)st='ot';else if(g.lg=='MLB')st=last[1]==9?'fs':'rest';else{const rem=g.lg=='NHL'?1200-last[2]:last[2];st=rem<=300?'fs':'rest'}
    const her=ts<=g.close&&g.close-ts<600;
    const add=(o)=>{o.n[c]+=1;o.nw[c]+=won;o.c[c]+=cnt;o.cw[c]+=cnt*won};
    if(her)add(a.her);if(st=='fs')add(a.fs);if(st=='rest')add(a.rest);
    if(st=='fs'&&c>=3&&c<=20){sp+=cnt*pr;sc+=cnt;if(her)kept=true}}
   if(sc>0)a.sides.push({won,price:sp/sc,kept})}}
 return A}

// Outcome-independent placebo (results in data/late_game_timing_artifact.json,
// robustness.placebo_outcome_independent_end): for each game, replace the real
// end with a fake end = scheduled start + league median game length + noise
// drawn independently of the result (NOT capped at the real final play; the
// first, capped version reintroduced the real end and was discarded). Then
// take the 10-minute window before the fake end and compute the 3-20c gap,
// 200 noise draws per league; report median and 2.5-97.5% range.

// Note: some 2025-26 close_time values carry fractional seconds; the candle endpoint rejects non-integer start_ts/end_ts (HTTP 400), hence Math.floor.
// ---- 6. More games (robustness check, Dec 15 2026) ----
// Same tests on games outside her window: NBA + NHL Oct 1 2025 - Feb 28 2026, MLB May 16 - Sep 30 2026
// (all before Kalshi's historical cutoff). ESPN games are matched only when BOTH team codes match
// (after the alias map below) and the start is within 20 min of Kalshi expected_expiration_time - 3h.
const ALIAS = { WSH: 'WAS', ARI: 'AZ', CHW: 'CWS', GS: 'GSW', NY: 'NYK', SA: 'SAS', NO: 'NOP', UTAH: 'UTA', NJ: 'NJD', LA: 'LAK', SJ: 'SJS', TB: 'TBL', KC: 'KC', SD: 'SD', SF: 'SF' };
async function morePull(X) { // X = {mk:{}, c:{}, sb:{}, match:{}, pbp:{}, st:{}}
  const R = { KXNBAGAME: ['2025-10-01', '2026-03-01'], KXNHLGAME: ['2025-10-01', '2026-03-01'], KXMLBGAME: ['2026-05-16', '2026-10-01'] };
  for (const [s, [a, b]] of Object.entries(R)) { const lo = Date.parse(a + 'T00:00:00Z') / 1000, hi = Date.parse(b + 'T12:00:00Z') / 1000; let cur = '', stop = false;
    while (!stop) { const r = await getJSON(`${KB}/historical/markets?series_ticker=${s}&limit=1000${cur ? '&cursor=' + cur : ''}`); if (!r || !r.markets) { X.st.err = (X.st.err || 0) + 1; break; }
      for (const m of r.markets) { const c = Date.parse(m.close_time) / 1000; if (c < lo) { stop = true; continue; } if (c >= hi) continue;
        X.mk[m.ticker] = { e: m.event_ticker, close: c, exp: Date.parse(m.expected_expiration_time) / 1000, res: m.result, v: +m.volume_fp || 0 }; }
      cur = r.cursor; if (!cur) break; }
    X.st[s] = Object.keys(X.mk).filter(t => t.startsWith(s)).length; }
  // ESPN scoreboards for each day of each range
  const jobs = []; for (const [s, [a, b]] of Object.entries(R)) { const lg = s.slice(2, 5);
    for (let d = Date.parse(a + 'T00:00:00Z') - 86400000; d <= Date.parse(b + 'T00:00:00Z'); d += 86400000) jobs.push([lg, new Date(d).toISOString().slice(0, 10).replace(/-/g, '')]); }
  let i = 0; const w1 = async () => { while (i < jobs.length) { const [lg, d] = jobs[i++]; const s = await getJSON(`https://site.api.espn.com/apis/site/v2/sports/${ESPN[lg]}/scoreboard?dates=${d}`);
    for (const ev of (s && s.events) || []) { const c = ev.competitions[0]; X.sb[ev.id] = { lg, date: Date.parse(ev.date) / 1000, teams: c.competitors.map(x => x.team.abbreviation) }; } } };
  await Promise.all([w1(), w1(), w1(), w1()]); X.sbDone = true;
  // match: both teams
  const evs = {}; for (const m of Object.values(X.mk)) evs[m.e] = m; const sbl = Object.entries(X.sb); X.unmatched = [];
  for (const [e, m] of Object.entries(evs)) { const lg = e.slice(2, 5), codes = e.split('-')[1].replace(/^\d\d[A-Z]{3}\d\d(\d{4})?/, ''), start = m.exp - 3 * 3600;
    const c = sbl.filter(([id, s]) => s.lg == lg && Math.abs(s.date - start) <= 1200 && s.teams.every(t => codes.includes(ALIAS[t] || t) || codes.includes(t)));
    if (c.length == 1) X.match[e] = c[0][0]; else X.unmatched.push(e + (c.length ? ':amb' : '')); }
  X.st.events = Object.keys(evs).length; X.st.matched = Object.keys(X.match).length;
  // candles (only matched games) + play-by-play
  const list = Object.keys(X.mk).filter(t => X.match[X.mk[t].e]); let j = 0;
  const w2 = async () => { while (j < list.length) { const t = list[j++]; const m = X.mk[t];
    const r = await getJSON(`${KB}/historical/markets/${t}/candlesticks?start_ts=${Math.floor(m.exp - 4 * 3600)}&end_ts=${Math.floor(m.close + 60)}&period_interval=1`);
    X.c[t] = r && r.candlesticks ? r.candlesticks.filter(k => k.yes_bid || k.price).map(k => [k.end_period_ts, +k.volume > 0 && k.price && k.price.close != null ? +k.price.close : null, +k.volume || 0]) : 'fail'; } };
  const ids = Object.entries(X.match); let k2 = 0;
  const w3 = async () => { while (k2 < ids.length) { const [e, id] = ids[k2++]; const lg = e.slice(2, 5); const d = await getJSON(`https://site.api.espn.com/apis/site/v2/sports/${ESPN[lg]}/summary?event=${id}`);
    if (!d || !d.plays) { X.pbp[e] = 'fail'; continue; }
    X.pbp[e] = lg == 'MLB' ? d.plays.filter(x => x.wallclock && x.period && x.period.number >= 7).map(x => [Date.parse(x.wallclock) / 1000, x.period.number, x.period.type == 'Top' ? 0 : x.period.type == 'Bottom' ? 1 : 2])
      : d.plays.filter(x => x.wallclock && x.period && x.period.number >= (lg == 'NBA' ? 4 : 3)).map(x => [Date.parse(x.wallclock) / 1000, x.period.number, toSec(x.clock && x.clock.displayValue)]); } };
  await Promise.all([w2(), w2(), w2(), w2(), w3(), w3(), w3()]); X.done = true;
}
// usage: const X6 = {mk:{}, c:{}, sb:{}, match:{}, pbp:{}, st:{}}; await morePull(X6);
//   const GG6 = buildGames([[X6.mk, X6.c, X6.pbp, t => t.slice(2, 5)]]); then the Section 2, 4 and 5 functions above.
