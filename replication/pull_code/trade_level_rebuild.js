// Trade-level rebuild of every table in papers/late-game-timing-artifact.md (Dec 18, 2026).
// Replaces the one-minute snapshots ("candles") used in the first version with every individual
// Kalshi execution. Run on a https://kalshi.com tab in the built-in browser (fetch to
// api.elections.kalshi.com and site.api.espn.com is allowed from there).
//
// Samples
//   MO: NBA/NHL/MLB game markets closing Mar 1 - May 15 2026 (Moshrefi's period). Trades from
//       4 h before scheduled start to market close.
//   CB: men's college basketball, closing Nov 3 - Dec 10 2026. Same span. (Live endpoints:
//       these markets are after Kalshi's historical cutoff.)
//   X6: NBA/NHL Oct 1 2025 - Feb 28 2026, MLB May 16 - Sep 30 2026. Trades from 5 min before the
//       final period (MLB: 7th inning) to market close (enough for the late-game tables).
// Games are matched to ESPN by league, scheduled start (+/- 20 min) and BOTH team codes (aliases
// below); college by start window and team names.
//
// Every trade is processed as it arrives and only aggregates are kept (raw trades would not fit
// in memory): per game, 1-cent price bins (trades, winning trades, contracts, winning contracts)
// for each time category; per side, final-stretch and close-window summaries; per side, the last
// trade price before each live checkpoint; and the game's 3-20c trades (for the placebo test).
// Per-game aggregates are saved to IndexedDB 'trbuild' so a closed pane does not lose the pull.

const KB = 'https://api.elections.kalshi.com/trade-api/v2';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function getJSON(u) {
  u = u.replace(/(_ts=\d+)\.\d+/g, '$1');                 // some close_time values carry fractional seconds
  for (let t = 0; t < 6; t++) { try { const r = await fetch(u); if (r.ok) return await r.json(); if (r.status == 400) return null; if (r.status == 429) await sleep(4000); } catch (e) {} await sleep(1500); }
  return null;
}
const ESPN = { NBA: 'basketball/nba', NHL: 'hockey/nhl', MLB: 'baseball/mlb', CBB: 'basketball/mens-college-basketball' };
const toSec = s => { if (!s) return null; const p = String(s).split(':'); return p.length == 2 ? (+p[0]) * 60 + (+p[1]) : +p[0]; };
const ALIAS = { WSH: 'WAS', ARI: 'AZ', CHW: 'CWS', GS: 'GSW', NY: 'NYK', SA: 'SAS', NO: 'NOP', UTAH: 'UTA', NJ: 'NJD', LA: 'LAK', SJ: 'SJS', TB: 'TBL' };
const REG = { NBA: 4, NHL: 3, MLB: 9, CBB: 2 };
// time categories: 0-4 = minutes before market close [0,10) [10,20) [20,30) [30,90) [90+);
// 5 final stretch, 6 rest of final period, 7 earlier (incl. pregame), 8 overtime, 9 after final play
const CATS = ['c0_10', 'c10_20', 'c20_30', 'c30_90', 'c90p', 'fs', 'rest', 'earlier', 'ot', 'after'];

window.RB = window.RB || { mk: {}, sb: {}, match: {}, pbp: {}, games: {}, st: {}, queue: [], done: {} };

// ---- 1. market lists ----
async function listHistorical(series, a, b, set) {
  const lo = Date.parse(a + 'T00:00:00Z') / 1000, hi = Date.parse(b + 'T12:00:00Z') / 1000; let cur = '', stop = false;
  while (!stop) { const r = await getJSON(`${KB}/historical/markets?series_ticker=${series}&limit=1000${cur ? '&cursor=' + cur : ''}`); if (!r || !r.markets) break;
    for (const m of r.markets) { const c = Date.parse(m.close_time) / 1000; if (c < lo) { stop = true; continue; } if (c >= hi) continue;
      if (m.result != 'yes' && m.result != 'no') continue;
      RB.mk[m.ticker] = { set, lg: series.slice(2, 5), e: m.event_ticker, close: c, exp: Date.parse(m.expected_expiration_time) / 1000, res: m.result }; }
    cur = r.cursor; if (!cur) break; }
}
async function listCollege() {
  const lo = Date.parse('2026-11-03T00:00:00Z') / 1000, hi = Date.parse('2026-12-11T00:00:00Z') / 1000; let cur = '';
  do { const r = await getJSON(`${KB}/markets?series_ticker=KXNCAAMBGAME&status=settled&min_close_ts=${lo}&max_close_ts=${hi}&limit=1000${cur ? '&cursor=' + cur : ''}`); if (!r) break;
    for (const m of r.markets) { if (m.result != 'yes' && m.result != 'no') continue;
      RB.mk[m.ticker] = { set: 'CB', lg: 'CBB', e: m.event_ticker, close: Date.parse(m.close_time) / 1000, exp: Date.parse(m.expected_expiration_time) / 1000, res: m.result, name: m.yes_sub_title }; }
    cur = r.cursor; } while (cur);
}
// ---- 2. ESPN scoreboards, matching, play-by-play ----
async function espnBoards() {
  const jobs = [], add = (lg, a, b) => { for (let d = Date.parse(a) - 86400000; d <= Date.parse(b); d += 86400000) jobs.push([lg, new Date(d).toISOString().slice(0, 10).replace(/-/g, '')]); };
  for (const lg of ['NBA', 'NHL', 'MLB']) add(lg, '2026-03-01', '2026-05-16');
  for (const lg of ['NBA', 'NHL']) add(lg, '2025-10-01', '2026-03-01');
  add('MLB', '2026-05-16', '2026-10-01'); add('CBB', '2026-11-03', '2026-12-11');
  let i = 0; const w = async () => { while (i < jobs.length) { const [lg, d] = jobs[i++];
    const s = await getJSON(`https://site.api.espn.com/apis/site/v2/sports/${ESPN[lg]}/scoreboard?dates=${d}${lg == 'CBB' ? '&groups=50&limit=500' : ''}`);
    for (const ev of (s && s.events) || []) { const c = ev.competitions[0];
      RB.sb[ev.id] = { lg, date: Date.parse(ev.date) / 1000, codes: c.competitors.map(x => x.team.abbreviation),
        names: c.competitors.map(x => [x.team.abbreviation, x.team.shortDisplayName, x.team.location, x.team.displayName].map(z => (z || '').toLowerCase().replace(/[^a-z0-9]/g, ''))) }; } } };
  await Promise.all([w(), w(), w(), w()]);
}
function matchGames() {
  const evs = {}; for (const [t, m] of Object.entries(RB.mk)) (evs[m.e] = evs[m.e] || { m, ts: [] }).ts.push(t);
  const byLg = {}; for (const [id, s] of Object.entries(RB.sb)) (byLg[s.lg] = byLg[s.lg] || []).push([id, s]);
  RB.unmatched = [];
  for (const [e, { m, ts }] of Object.entries(evs)) { const L = byLg[m.lg] || []; let c;
    if (m.lg == 'CBB') { const sides = ts.map(t => [RB.mk[t].name.toLowerCase().replace(/[^a-z0-9]/g, ''), t.split('-').pop().toLowerCase()]);
      c = L.filter(([id, s]) => s.date >= m.exp - 4 * 3600 && s.date <= m.exp - 0.5 * 3600 && sides.every(([n, code]) => s.names.some(tm => tm.includes(n) || tm[0] == code))); }
    else { const codes = e.split('-')[1].replace(/^\d\d[A-Z]{3}\d\d(\d{4})?/, ''), start = m.exp - 3 * 3600;
      c = L.filter(([id, s]) => Math.abs(s.date - start) <= 1200 && s.codes.every(t => codes.includes(ALIAS[t] || t) || codes.includes(t))); }
    if (c.length == 1) RB.match[e] = c[0][0]; else RB.unmatched.push(e + (c.length ? ':amb' : '')); }
  RB.st.events = Object.keys(evs).length; RB.st.matched = Object.keys(RB.match).length;
}
async function espnPbp() {
  const lgOf = {}; for (const m of Object.values(RB.mk)) lgOf[m.e] = m.lg;
  const ids = Object.entries(RB.match).filter(([e]) => !RB.pbp[e]); let j = 0;
  const w = async () => { while (j < ids.length) { const [e, id] = ids[j++]; const lg = lgOf[e];
    const d = await getJSON(`https://site.api.espn.com/apis/site/v2/sports/${ESPN[lg]}/summary?event=${id}`);
    if (!d || !d.plays) { RB.pbp[e] = 'fail'; continue; }
    RB.pbp[e] = lg == 'MLB'
      ? d.plays.filter(x => x.wallclock && x.period && x.period.number >= 7).map(x => [Date.parse(x.wallclock) / 1000, x.period.number, x.period.type == 'Top' ? 0 : x.period.type == 'Bottom' ? 1 : 2])
      : d.plays.filter(x => x.wallclock && x.period && x.period.number >= REG[lg]).map(x => [Date.parse(x.wallclock) / 1000, x.period.number, toSec(x.clock && x.clock.displayValue)]);
    RB.pbp[e].sort((a, b) => a[0] - b[0]); } };
  await Promise.all([w(), w(), w(), w(), w()]);
}
// ---- 3. game state and checkpoints ----
function stateAt(lg, p, i) { // p[i] = last play at or before the trade; returns [category, seconds left in regulation or null]
  if (i < 0) return [7, null]; const x = p[i]; if (x[1] > REG[lg]) return [8, null];
  if (lg == 'MLB') return x[1] == 9 ? [5, null] : [6, null];
  if (x[1] < REG[lg]) return [7, null]; if (x[2] == null) return [-1, null];
  const rem = lg == 'NHL' ? 1200 - x[2] : x[2]; return rem <= 300 ? [5, rem] : [6, rem];
}
function checkpointTime(lg, p, which) { let pl = null;
  if (lg == 'MLB') pl = which == 'early' ? p.find(x => x[1] == 9) : p.find(x => x[1] == 9 && x[2] == 1);
  else { const X = which == 'early' ? 180 : 60; pl = p.find(x => x[1] == REG[lg] && x[2] != null && (lg == 'NHL' ? 1200 - x[2] : x[2]) <= X); }
  return pl ? pl[0] : null; }
// ---- 4. trades: pull one market and fold into its game's aggregates ----
function gameFor(e) {
  if (RB.games[e]) return RB.games[e];
  if (!RB.evm) { RB.evm = {}; for (const t of Object.keys(RB.mk)) (RB.evm[RB.mk[t].e] = RB.evm[RB.mk[t].e] || []).push(t); }
  const ts = RB.evm[e], m = RB.mk[ts[0]], p = RB.pbp[e];
  const g = RB.games[e] = { e, lg: m.lg, set: m.set, close: m.close, exp: m.exp, start: RB.sb[RB.match[e]].date, fin: p[p.length - 1][0],
    ot: p.some(x => x[1] > REG[m.lg]) ? 1 : 0, Te: checkpointTime(m.lg, p, 'early'), Tl: checkpointTime(m.lg, p, 'late'),
    bins: new Float32Array(CATS.length * 100 * 4), comp: {}, sides: [], cheap: [], left: ts.length };
  return g;
}
async function pullMarket(t) {
  const m = RB.mk[t], g = gameFor(m.e), p = RB.pbp[m.e], lg = m.lg, won = m.res == 'yes' ? 1 : 0;
  const finalPeriodStart = (p.find(x => lg == 'MLB' ? x[1] >= 7 : x[1] >= REG[lg]) || p[0])[0];
  const a = Math.floor(m.set == 'X6' ? finalPeriodStart - 300 : m.exp - 7 * 3600), b = Math.floor(m.close + 1);  // exp = start + 3h, so exp - 7h = 4h before start
  const ep = m.set == 'CB' ? `${KB}/markets/trades` : `${KB}/historical/trades`;
  const tr = []; let cur = '', ok = true;
  do { const r = await getJSON(`${ep}?ticker=${t}&min_ts=${a}&max_ts=${b}&limit=1000${cur ? '&cursor=' + cur : ''}`);
    if (!r || !r.trades) { ok = false; break; } RB.st.pages = (RB.st.pages || 0) + 1;
    for (const x of r.trades) tr.push(Date.parse(x.created_time) / 1000, +x.yes_price_dollars, +x.count_fp); cur = r.cursor; } while (cur);
  if (!ok) { RB.st.fail = (RB.st.fail || 0) + 1; RB.failed = (RB.failed || []).concat(t); }
  const n = tr.length / 3, idx = Array.from({ length: n }, (_, k) => k).sort((x, y) => tr[3 * x] - tr[3 * y]);
  RB.st.trades = (RB.st.trades || 0) + n;
  const side = { t, won, fsS: 0, fsC: 0, fsKept: 0, herS: 0, herC: 0, cpE: null, cpL: null };
  let pi = -1;
  for (const k of idx) { const ts = tr[3 * k], pr = tr[3 * k + 1], cnt = tr[3 * k + 2], c = Math.round(pr * 100);
    if (c <= 0 || c >= 100 || ts > m.close) continue;
    while (pi + 1 < p.length && p[pi + 1][0] <= ts) pi++;
    let [cat, rem] = ts > g.fin ? [9, null] : stateAt(lg, p, pi); if (cat < 0) { RB.st.unk = (RB.st.unk || 0) + 1; continue; }
    const tte = (m.close - ts) / 60, tc = tte < 10 ? 0 : tte < 20 ? 1 : tte < 30 ? 2 : tte < 90 ? 3 : 4;
    for (const C of [tc, cat]) { const o = (C * 100 + c) * 4; g.bins[o] += 1; g.bins[o + 1] += won; g.bins[o + 2] += cnt; g.bins[o + 3] += cnt * won; }
    const cheap = c >= 3 && c <= 20, her = tc == 0;
    if (cheap && ts >= g.start + 3600) g.cheap.push(ts, pr, cnt, won);   // kept for the placebo test (fake ends fall well after the first hour)
    if (her && cheap) { const lab = cat == 5 ? (rem != null && rem <= 60 ? 'fs_last1' : 'fs_1to5') : CATS[cat]; g.comp[lab] = (g.comp[lab] || 0) + cnt; }
    if (her) { side.herS += cnt * pr; side.herC += cnt; }
    if (cat == 5 && cheap) { side.fsS += cnt * pr; side.fsC += cnt; if (her) side.fsKept = 1; }
    if (g.Te && ts <= g.Te && ts >= g.Te - 300) side.cpE = pr;
    if (g.Tl && ts <= g.Tl && ts >= g.Tl - 300) side.cpL = pr; }
  g.sides.push(side); g.left--;
  if (g.left == 0) await idbPut(g);
}
// ---- 5. IndexedDB persistence ----
function idb() { return new Promise((res, rej) => { const q = indexedDB.open('trbuild', 1); q.onupgradeneeded = () => q.result.createObjectStore('g'); q.onsuccess = () => res(q.result); q.onerror = rej; }); }
async function idbPut(g) { const db = await idb(); await new Promise(r => { const tx = db.transaction('g', 'readwrite'); tx.objectStore('g').put({ ...g, bins: Array.from(g.bins), cheap: g.cheap }, g.e); tx.oncomplete = r; tx.onerror = r; }); db.close(); }
async function idbAll() { const db = await idb(); return new Promise(res => { const out = []; const c = db.transaction('g').objectStore('g').openCursor(); c.onsuccess = ev => { const x = ev.target.result; if (x) { out.push(x.value); x.continue(); } else { db.close(); res(out); } }; }); }
// ---- 6. driver ----
async function buildAll() {
  RB.st.phase = 'lists';
  await listHistorical('KXNBAGAME', '2026-03-01', '2026-05-16', 'MO'); await listHistorical('KXNHLGAME', '2026-03-01', '2026-05-16', 'MO'); await listHistorical('KXMLBGAME', '2026-03-01', '2026-05-16', 'MO');
  await listHistorical('KXNBAGAME', '2025-10-01', '2026-03-01', 'X6'); await listHistorical('KXNHLGAME', '2025-10-01', '2026-03-01', 'X6'); await listHistorical('KXMLBGAME', '2026-05-16', '2026-10-01', 'X6');
  await listCollege(); RB.st.markets = Object.keys(RB.mk).length;
  RB.st.phase = 'espn'; await espnBoards(); matchGames(); await espnPbp();
  const have = new Set((await idbAll()).map(g => g.e));
  RB.queue = Object.keys(RB.mk).filter(t => { const e = RB.mk[t].e; return RB.match[e] && Array.isArray(RB.pbp[e]) && RB.pbp[e].length && !have.has(e); });
  RB.st.phase = 'trades'; RB.st.queued = RB.queue.length; let i = 0;
  const w = async () => { while (i < RB.queue.length) { const t = RB.queue[i++]; try { await pullMarket(t); } catch (err) { RB.st.err = (RB.st.err || 0) + 1; RB.lastErr = String(err); } RB.st.marketsDone = i; } };
  await Promise.all(Array.from({ length: 6 }, w)); RB.st.phase = 'done';
}

// exports (the file is injected wrapped in a function, so re-running it does not clash)
Object.assign(window, { getJSON, stateAt, checkpointTime, pullMarket, idbAll, idbPut, buildAll, CATS, REG });

// ---------------------------------------------------------------------------
// Analysis (all on individual trades). Main weighting = trade count (as Moshrefi);
// contract weighting reported as a check. Ranges: 200 game bootstraps (bins), 2,000 for
// paired/retention differences. RNG: mulberry32 with fixed seeds.
// ---------------------------------------------------------------------------
const mulberry32 = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const q = (a, f) => { const s = a.filter(x => x != null && isFinite(x)).sort((x, y) => x - y); return s.length ? s[Math.floor(f * (s.length - 1))] : null; };
function fitBins(S, w) { // S: Float64Array(400) [n,nw,ct,cw] per cent; w = 'n' (trades) or 'c' (contracts)
  const o = w == 'n' ? 0 : 2; let a = 0, b = 1;
  for (let it = 0; it < 30; it++) { let g0 = 0, g1 = 0, h00 = 0, h01 = 0, h11 = 0;
    for (let c = 1; c < 100; c++) { const N = S[c * 4 + o], Y = S[c * 4 + o + 1]; if (!N) continue; const x = Math.log(c / (100 - c)), p = 1 / (1 + Math.exp(-(a + b * x))), s = p * (1 - p) * N;
      g0 += Y - N * p; g1 += (Y - N * p) * x; h00 += s; h01 += s * x; h11 += s * x * x; }
    const det = h00 * h11 - h01 * h01; if (!det) break; a += (h11 * g0 - h01 * g1) / det; b += (-h01 * g0 + h00 * g1) / det; }
  let N = 0, D = 0; for (let c = 3; c <= 20; c++) { N += S[c * 4 + o]; D += S[c * 4 + o + 1] - S[c * 4 + o] * c / 100; }
  return { slope: b, intercept: a, gap: N ? 100 * D / N : null };
}
function sumBins(G, cat) { const S = new Float64Array(400); for (const g of G) { const B = g.bins; for (let k = 0; k < 400; k++) S[k] += B[cat * 400 + k]; } return S; }
function summarizeCat(G, cat, w = 'n', nb = 200, seed = 1) {
  const has = G.filter(g => { const B = g.bins; for (let k = 0; k < 400; k += 4) if (B[cat * 400 + k]) return true; return false; });
  const f = fitBins(sumBins(has, cat), w), rnd = mulberry32(seed), sl = [], gp = [];
  for (let i = 0; i < nb; i++) { const R = has.map(() => has[Math.floor(rnd() * has.length)]); const r = fitBins(sumBins(R, cat), w); sl.push(r.slope); gp.push(r.gap); }
  let trades = 0, cheap = 0; const S = sumBins(has, cat); for (let c = 1; c < 100; c++) { trades += S[c * 4]; if (c >= 3 && c <= 20) cheap += S[c * 4]; }
  return { games: has.length, trades, cheapTrades: cheap, ...f, slopeCi: [q(sl, .025), q(sl, .975)], gapCi: [q(gp, .025), q(gp, .975)] };
}
function retention(G, seed = 11) {
  const rows = []; for (const g of G) for (const s of g.sides) if (s.fsC > 0) rows.push({ e: g.e, won: s.won, price: s.fsS / s.fsC, kept: s.fsKept, lag: (g.close - g.fin) / 60 });
  const gap = S => S.length ? 100 * S.reduce((a, r) => a + r.won - r.price, 0) / S.length : null;
  const W = rows.filter(r => r.won), L = rows.filter(r => !r.won), K = rows.filter(r => r.kept), rnd = mulberry32(seed), d = [];
  for (let i = 0; i < 2000; i++) { const B = rows.map(() => rows[Math.floor(rnd() * rows.length)]), k = B.filter(r => r.kept); if (k.length) d.push(gap(k) - gap(B)); }
  const med = a => q(a, .5);
  return { sides: rows.length, winners: W.length, keepW: W.filter(r => r.kept).length / Math.max(1, W.length), keepL: L.filter(r => r.kept).length / Math.max(1, L.length),
    gapAll: gap(rows), nKept: K.length, winsKept: K.filter(r => r.won).length, gapKept: gap(K), diff: K.length ? gap(K) - gap(rows) : null, diffCi: [q(d, .025), q(d, .975)],
    lagW: med(W.map(r => r.lag)), lagL: med(L.map(r => r.lag)) };
}
function checkpointRows(G, which) {
  const rows = []; for (const g of G) { const T = which == 'early' ? g.Te : g.Tl; if (!T || T > g.fin) continue;
    for (const s of g.sides) { const pr = which == 'early' ? s.cpE : s.cpL; if (pr == null || pr < 0.03 || pr > 0.2) continue;
      rows.push({ e: g.e, pr, won: s.won, toFinal: (g.fin - T) / 60, toClose: (g.close - T) / 60 }); break; } }
  return rows;
}
function pairedWindow(R, keep, seed = 7) {
  const gap = S => S.length ? 100 * S.reduce((s, r) => s + r.won - r.pr, 0) / S.length : null, F = R.filter(keep), rnd = mulberry32(seed), d = [];
  for (let i = 0; i < 2000; i++) { const B = R.map(() => R[Math.floor(rnd() * R.length)]); const b = gap(B.filter(keep)); if (b != null) d.push(b - gap(B)); }
  const W = R.filter(r => r.won), L = R.filter(r => !r.won);
  return { n: R.length, wins: W.length, gapAll: gap(R), kept: F.length, keptWins: F.filter(r => r.won).length, gapKept: gap(F), diff: F.length ? gap(F) - gap(R) : null,
    diffCi: d.length > 100 ? [q(d, .025), q(d, .975)] : null, keepW: W.filter(keep).length / Math.max(1, W.length), keepL: L.filter(keep).length / Math.max(1, L.length) };
}
function windowGap(G, endOf, w = 'n') { let N = 0, D = 0; // 3-20c trades in the 10 min before endOf(g)
  for (const g of G) { const E = endOf(g); if (E == null) continue; const c = g.cheap; for (let i = 0; i < c.length; i += 4) { const ts = c[i]; if (ts > E || ts < E - 600) continue; const wt = w == 'n' ? 1 : c[i + 2]; N += wt; D += wt * (c[i + 3] - c[i + 1]); } }
  return N ? 100 * D / N : null; }
function placebo(G, draws = 200, seed = 5) {
  const dur = G.map(g => g.fin - g.start), rnd = mulberry32(seed), out = [];
  for (let k = 0; k < draws; k++) { const fake = new Map(G.map(g => [g.e, g.start + dur[Math.floor(rnd() * dur.length)]])); out.push(windowGap(G, g => fake.get(g.e))); }
  return { closeWindow: windowGap(G, g => g.close), finalPlayWindow: windowGap(G, g => g.fin), placeboMedian: q(out, .5), placeboRange: [q(out, .025), q(out, .975)] };
}
function bands(G) { const B = { '3-10': [3, 10], '10-20': [10, 20], '20-40': [20, 40], '40-60': [40, 60] }, out = {};
  const rows = []; for (const g of G) for (const s of g.sides) if (s.herC > 0) rows.push({ won: s.won, p: 100 * s.herS / s.herC });
  for (const [k, [lo, hi]] of Object.entries(B)) { const R = rows.filter(r => r.p >= lo && r.p < hi); out[k] = [R.length ? R.reduce((a, r) => a + 100 * r.won - r.p, 0) / R.length : null, R.length]; }
  return out; }
function composition(G) { const v = {}; let t = 0; for (const g of G) for (const [k, x] of Object.entries(g.comp)) { v[k] = (v[k] || 0) + x; t += x; }
  for (const k in v) v[k] = Math.round(1000 * v[k] / t) / 10; return v; }
async function analyzeAll() {
  const all = (await idbAll()).map(g => ({ ...g, bins: Float32Array.from(g.bins) })), out = {};
  const sets = { MO: ['NBA', 'NHL', 'MLB'], CB: ['CBB'], X6: ['NBA', 'NHL', 'MLB'] };
  for (const [set, lgs] of Object.entries(sets)) { out[set] = {};
    const groups = lgs.map(lg => [lg, all.filter(g => g.set == set && g.lg == lg)]); if (lgs.length > 1) groups.push(['ALL', all.filter(g => g.set == set)]);
    for (const [lg, G] of groups) { const o = out[set][lg] = { games: G.length, trades: G.reduce((a, g) => { let s = 0; for (let c = 1; c < 100; c++) s += g.bins[(5 * 100 + c) * 4] + g.bins[(6 * 100 + c) * 4] + g.bins[(7 * 100 + c) * 4] + g.bins[(8 * 100 + c) * 4] + g.bins[(9 * 100 + c) * 4]; return a + s; }, 0), bins: {}, binsContracts: {} };
      const cats = set == 'X6' ? [0, 5, 6] : [0, 1, 2, 3, 4, 5, 6, 7];
      for (const k of cats) { o.bins[CATS[k]] = summarizeCat(G, k, 'n'); o.binsContracts[CATS[k]] = summarizeCat(G, k, 'c', 100); }
      if (lg != 'ALL') { o.retention = retention(G); o.composition = composition(G); o.bands = bands(G);
        o.paired = {}; for (const w of ['early', 'late']) { const R = checkpointRows(G, w); o.paired[w] = { finalPlay: pairedWindow(R, r => r.toFinal <= 10), close: pairedWindow(R, r => r.toClose <= 10) }; }
        if (set != 'X6') o.placebo = placebo(G); } } }
  return out;
}
Object.assign(window, { analyzeAll, fitBins, summarizeCat, retention, checkpointRows, pairedWindow, placebo, bands, composition });

// Run notes (Dec 18, 2026): after matchGames(), two fixes were applied before the trade phase:
// (1) every matched market's exp was reset to ESPN start + 3 h (NBA playoff markets had
//     expected_expiration_time 6-8.5 h after the real start, which would have cut the trade window);
// (2) 60 unmatched pro games were matched with a +/-12 h start window, still requiring BOTH team
//     codes and a unique candidate (mostly NBA playoffs and NHL games with start offsets > 20 min).
